const http=require('http');
const handleRoutes=require('./routes/router');
const {connectDB}=require('./config/db');
const {setCorsHeaders}=require('./utils/corsHeaders.js');
const {parseBody}=require('./utils/bodyParser.js')


const server=http.createServer(async(req,res)=>{
    setCorsHeaders(req,res);
    console.log(req.method,req.url);
    if (req.method === 'OPTIONS') {
    res.writeHead(204);// wirteHead(statuscode,status Message,headers)
    res.end();
    return;
    }

    try{
        await handleRoutes(req,res);

    }catch(err){
        console.error(err);
        res.writeHead(500,{"content-type":'text/plain'});
        res.end("500 Internal Server Error");
    }
})

const PORT=3005;

async function Start(){
    await connectDB();

    server.listen(PORT,()=>{
    console.log(`server is running at http://localhost${PORT}`);
    })
}

Start();

