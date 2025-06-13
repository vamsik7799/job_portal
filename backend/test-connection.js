require('dotenv').config();
const mongoose = require('mongoose');

const testDatabaseInfo = async () => {
  try {
    console.log('🔄 Testing MongoDB connection and getting database info...');
    console.log('📍 Connecting to: workethnic.zycswt4.mongodb.net');
    
    // Connect to MongoDB (without deprecated options)
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ MongoDB connection successful!');
    console.log('📊 Database name:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    console.log('📈 Ready state:', mongoose.connection.readyState);
    
    // Get database info
    console.log('\n📋 DATABASE INFORMATION:');
    console.log('=' .repeat(50));
    
    // List all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📁 Total Collections: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log('\n📂 Collections in database:');
      for (let i = 0; i < collections.length; i++) {
        const collection = collections[i];
        console.log(`   ${i + 1}. ${collection.name}`);
        
        // Get document count for each collection
        try {
          const count = await mongoose.connection.db.collection(collection.name).countDocuments();
          console.log(`      📄 Documents: ${count}`);
        } catch (err) {
          console.log(`      📄 Documents: Unable to count`);
        }
      }
    } else {
      console.log('📭 No collections found (database is empty)');
    }
    
    // Database stats
    console.log('\n📊 DATABASE STATS:');
    try {
      const stats = await mongoose.connection.db.stats();
      console.log(`   💾 Database size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   🗃️  Collections: ${stats.collections}`);
      console.log(`   📑 Documents: ${stats.objects}`);
      console.log(`   🔢 Indexes: ${stats.indexes}`);
    } catch (err) {
      console.log('   📊 Unable to get database stats');
    }
    
    console.log('\n🎉 Database connection and info retrieval successful!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Connection closed');
    process.exit(0);
  }
};

testDatabaseInfo();