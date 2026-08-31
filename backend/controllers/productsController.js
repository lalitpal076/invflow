const products=require('../models/products');
const {parseBody}=require('../utils/bodyParser');
const parseURL=require('../utils/queryParser');
const productsController={
    getProducts:async(req,res)=>{
        const product= await products.get(req.user._id);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(product));

    },
    getCategories:async(req,res)=>{
        const result= await products.categories(req.user._id);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(result));

    },
    getProductById:async(req,res)=>{
        const prodId=req.url.match(/^\/api\/products\/([0-9a-fA-F]+)$/);
        console.log("product Id",prodId[1]);
        const product= await products.getById(prodId[1]);
        console.log("product fetched by id",product);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(product));
    },
    addProducts:async (req,res)=>{
        const body=await parseBody(req);
        console.log("body",body);
        const result=await products.add(req.user._id,body);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify({"success":true,"data":result}));
    },
    updateProduct:async(req, res)=>{
        const prodId=req.url.match(/^\/api\/products\/([0-9a-fA-F]+)$/);
        console.log("product Id",prodId[1]);
        const body=await parseBody(req);
        const product= await products.update(req.user._id,prodId[1],body);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(product));
    },
    modifyProduct:async(req, res)=>{
        const prodId=req.url.match(/^\/api\/products\/([0-9a-fA-F]+)\/stock$/);
        console.log("product Id",prodId[1]);
        const delta=await parseBody(req);
        const result= await products.modify(prodId[1],delta.delta);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(result));
    },
    deleteProduct:async(req,res)=>{
        const prodId=req.url.match(/^\/api\/products\/([0-9a-fA-F]+)$/);
        console.log("product Id",prodId[1]);
        const result= await products.delete(prodId[1]);
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(result));
    },
    getProductByFilter:async(req,res)=>{
        const parseUrlObj=parseURL(req);
        console.log("hme yha mila query me:",parseUrlObj.query);
        const {category,search,lowStock}=parseUrlObj.query;
        const result= await products.getByFilter(req.user._id,{category,search,lowStock});
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(result));
    },
    getStats:async(req,res)=>{
        const product= await products.get(req.user._id);
        const totalProducts=product.length;
        const totalStock=product.reduce((acc,current)=>acc+current.stock,0);
        const totalValue=product.reduce((acc, current)=>acc+(current.stock*current.price),0);
        const lowStockCount=product.reduce((acc,current)=>acc+(current.stock<current.minStock?1:0),0);
        const result={totalProducts,totalStock,totalValue,lowStockCount}
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify(result));
        console.log("Ye result send kiya stats ka: ",result);
    }
}

module.exports=productsController;