function parseURL(req){
    const baseURL=`http://${req.headers.host||'localhost'}`;
    const parsedURl=new URL(req.url,baseURL);

    const query=Object.fromEntries(parsedURl.searchParams);
        return {
        pathname:parsedURl.pathname,
        protocol:parsedURl.protocol,
        host:parsedURl.host,
        port:parsedURl.port,
        query:query
    }
}

module.exports=parseURL;