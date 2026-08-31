const {MongoClient}=require('mongodb');

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = "invflowDB";

const client=new MongoClient(MONGO_URI);
let _db=null;



async function connectDB() {
    if(_db)return _db;

    try{
        await client.connect();
        _db=client.db(DB_NAME);
        console.log("Database Connected successfully");

        //Unique email Index
        await _db.collection('users').createIndex({email:1},{unique:true});
        // TTL index: automatically delete expired sessions
        await _db.collection('sessions').createIndex({expiresAt:1},{expireAfterSeconds:0});

        await _db.collection('products').createIndex({userId:1});


        return _db;

    }catch(error){
        console.log("Connection Error:",error.message);

    }
}

function getDB(){
    if(!_db)throw new Error("Database not initialized!");
    return _db;
}

module.exports={connectDB,getDB};