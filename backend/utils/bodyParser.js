const parseBody=(req)=>{
    const contentType=req.headers['content-type'];
    return new Promise((resolve,reject)=>{
        try{
            const rawChunks=[];

            req.on('data', chunks=>rawChunks.push(chunks));

            req.on('end',()=>{
                if(rawChunks.length===0) return resolve({})
                    
                try{
                   // sare chunks ko Buffer.concat se ek sath merge kiya aur string me convert kiya
                    const completeBodyString=Buffer.concat(rawChunks).toString();

                    //Json string ko js object me parse krna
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
            // 3. Network ya Stream error aane par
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