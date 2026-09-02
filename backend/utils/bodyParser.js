const parseBody=(req)=>{
    const contentType=req.headers['content-type'];
    return new Promise((resolve,reject)=>{
        try{
            const rawChunks=[];

            req.on('data', chunks=>rawChunks.push(chunks));

            req.on('end',()=>{
                if(rawChunks.length===0) return resolve({})
                    
                try{
                    const completeBodyString=Buffer.concat(rawChunks).toString();

                    if(contentType && contentType.includes("application/json")){
                        const parsedData=JSON.parse(completeBodyString);
                        resolve(parsedData);
                    }else{
                        const params = new URLSearchParams(completeBodyString);
                        const parsedData= Object.fromEntries(params);
                        resolve(parsedData);
                    }
                    
                }catch(err){
                    reject(new Error('Invalid JSON format'));
                }
            })
            // 3. Network or Stream error 
            req.on('error',(err)=>{
                reject(err);
            })
        }
        catch(err){
            reject(err);
        }
    })
}
module.exports={parseBody}