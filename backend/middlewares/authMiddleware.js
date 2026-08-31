const {parse,serialize}=require('cookie');
const {ObjectId}=require('mongodb');
const {getDB}=require('../config/db');

function requireAuth(handler){
    return async(req,res)=>{
        const cookies=parse(req.headers.cookie);
        console.log("Cookies: ",cookies);
        const sessionId=cookies.sid;

        //Cookie missing
        if(!sessionId){
            res.writeHead(302,{Location:"/login"});
            return res.end();
        }

        const db=getDB();
        //Check session in mongoDB
        const session=await db.collection('sessions').findOne({sessionId});
        if(!session){
            res.writeHead(302,{Location:'/login'});
            return res.end();
        }

        //Fetch user details
        const user=await db.collection('users').findOne({_id:new ObjectId(session.userId)},{projection:{password:0}});
        if(!user){
            res.writeHead(302,{Location:'/login'});
            return res.end();
        }
        //Attach user Object & userId directly to the req object
        req.user=user;
        req.sessionId=sessionId;

        //Execute the actual handler
        return handler(req,res);
    };
}

module.exports=requireAuth;