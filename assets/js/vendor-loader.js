/* Loads a page's heavy vendor libraries on first use instead of on page load.
   Each page lists its libraries, in order, in <meta name="fto-vendor" content="..."> tags. */
(function(){
  var srcs=[].map.call(document.querySelectorAll('meta[name="fto-vendor"]'),function(m){return m.getAttribute('content');});
  if(!srcs.length){return;}
  var promise=null;
  function start(){
    if(promise){return promise;}
    promise=srcs.reduce(function(chain,src){
      return chain.then(function(){
        return new Promise(function(resolve,reject){
          var s=document.createElement('script');
          s.src=src;
          s.async=false;
          s.onload=function(){resolve();};
          s.onerror=function(){reject(new Error('Could not load '+src));};
          document.head.appendChild(s);
        });
      });
    },Promise.resolve());
    promise.catch(function(){promise=null;});
    return promise;
  }
  window.__vendorLoad=start;
  ['pointerdown','touchstart','keydown','focusin','change'].forEach(function(type){
    document.addEventListener(type,function(){start().catch(function(){});},{once:true,capture:true,passive:true});
  });
})();
