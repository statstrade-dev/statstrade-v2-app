// Keep a normal same-origin worker URL so relative site-map requests resolve.
self.onmessage=async event=>{
 const url=new URL(event.data.moduleURL,self.location.href);
 if(url.origin!==self.location.origin||!url.pathname.startsWith('/workers/'))throw Error('Invalid runtime module');
 await import(url.href);
 globalThis.onconnect({ports:[event.ports[0]]});
};
