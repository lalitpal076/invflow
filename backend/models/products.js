const {getDB}=require('../config/db');
const {ObjectId}=require('mongodb');

const products={
    
    add:async (Id,product)=>{
        const db=getDB();
        product.userId=new ObjectId(Id);
        product.createdAt=new Date();
        await db.collection('products').insertOne({...product});
        return product;
    },
    delete:async (prodId)=>{
        const db=getDB();
            const result=await db.collection('products').deleteOne({_id:new ObjectId(prodId)});
            return result;     
    },
    update:async (userId,prodId,productData)=>{
        const db=getDB();
        console.log("Updated Product: ",productData);
        productData.userId=new ObjectId(userId);
        productData.updatedAt=new Date();
        await db.collection('products').replaceOne({_id:new ObjectId(prodId)},productData);
        return productData;
    },
    modify:async (prodId,delta)=>{
        const db=getDB();
        console.log("Updated delta: ",delta);
        const result=await db.collection('products').updateOne({_id:new ObjectId(prodId)},{$inc:{stock:delta}});
        return result;
    },
    get:async (userId)=>{
        const db=getDB();
        const products=await db.collection('products').find({userId:new ObjectId(userId)}).toArray();
        return products;
    },
    getById:async (prodId)=>{
        const db=getDB();
            const products=await db.collection('products').findOne({_id:new ObjectId(prodId)});
            return products;     
    },
    getByFilter:async (userId,{category,search,lowStock})=>{
        const db=getDB();
        if(category && lowStock && search){
            const result=await db.collection('products').find({userId:new ObjectId(userId),category,name:search,$expr:{$lt:["$stock","$minStock"]}}).toArray();
            return result;            
        }
        if(category && lowStock){
            const result=await db.collection('products').find({userId:new ObjectId(userId),category,$expr:{$lt:["$stock","$minStock"]}}).toArray();
            return result;            
        }
        if(category){
            const result=await db.collection('products').find({userId:new ObjectId(userId),category}).toArray();
            return result;            
        }
        if(lowStock){
            const result=await db.collection('products').find({userId:new ObjectId(userId),$expr:{$lt:["$stock","$minStock"]}}).toArray();
            return result;            
        }
        if(search){
            const result=await db.collection('products').find({userId:new ObjectId(userId),name:search}).toArray();
            return result;            
        }     
    },
    categories:async(userId)=>{
        const db=getDB();
        const result=await db.collection('products').distinct('category',{userId:new ObjectId(userId)});
        return result;
    }

}

module.exports=products;