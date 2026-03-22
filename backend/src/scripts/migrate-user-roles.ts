import { MongoClient } from 'mongodb';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai_recruitment';

async function migrateUserRoles() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    const db = client.db('ai_recruitment');
    const usersCollection = db.collection('users');

    // Find all users without a role or with null/undefined role
    const usersWithoutRole = await usersCollection
      .find({
        $or: [
          { role: null },
          { role: undefined },
          { role: { $exists: false } },
        ],
      })
      .toArray();

    console.log(`Found ${usersWithoutRole.length} users without a role`);

    if (usersWithoutRole.length > 0) {
      // Update all users without roles - assign them as 'candidate' by default
      const result = await usersCollection.updateMany(
        {
          $or: [
            { role: null },
            { role: undefined },
            { role: { $exists: false } },
          ],
        },
        {
          $set: { role: 'candidate' },
        },
      );

      console.log(`Updated ${result.modifiedCount} users with 'candidate' role`);

      // List all users and their roles
      const allUsers = await usersCollection
        .find({}, { projection: { email: 1, role: 1 } })
        .toArray();

      console.log('\nAll users after migration:');
      allUsers.forEach((user) => {
        console.log(`- ${user.email}: ${user.role}`);
      });
    }
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await client.close();
  }
}

migrateUserRoles().catch(console.error);
