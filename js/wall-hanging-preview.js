(function (root) {
  "use strict";
  const product = Object.freeze({
    slug: "merry-christmas-beaded-wall-hanging",
    name: "Merry Christmas Beaded Wall Hanging",
    basePrice: 19999,
    defaultColours: ["White", "Red", "Green"],
    previewPartDefaults: { Lettering:"Red", "Christmas tree":"Green", "Decorative details":"Green" },
    previewColourParts: ["Christmas tree", "Lettering", "Decorative details"],
    previewSupportsAccent: true,
    previewAccentDefault: "Red",
    requiresHardwareSelection: false,
    supportsPersonalization: true,
    personalizationMaxLength: 19,
    personalizationLabel: "Custom bead lettering",
    personalizationPlaceholder: "Merry Christmas",
    attachmentDescription: "Wooden dowel, hanging cord and beaded fringe",
    referenceImageUrl: "images/christmas-collection/merry-christmas-beaded-wall-hanging-reference.jpg"
  });
  const defaultLines = ["MERRY","CHRISTMAS"];
  const alphabet = {
    A:[14,17,31,17,17],B:[30,17,30,17,30],C:[15,16,16,16,15],D:[30,17,17,17,30],
    E:[31,16,30,16,31],F:[31,16,30,16,16],G:[15,16,19,17,15],H:[17,17,31,17,17],
    I:[31,4,4,4,31],J:[7,2,2,18,12],K:[17,18,28,18,17],L:[16,16,16,16,31],
    M:[17,27,21,17,17],N:[17,25,21,19,17],O:[14,17,17,17,14],P:[30,17,30,16,16],
    Q:[14,17,21,18,13],R:[30,17,30,18,17],S:[15,16,14,1,30],T:[31,4,4,4,4],
    U:[17,17,17,17,14],V:[17,17,17,10,4],W:[17,17,21,27,17],X:[17,10,4,10,17],
    Y:[17,10,4,4,4],Z:[31,2,4,8,31]," ":[0,0,0,0,0]
  };
  function lettering(value) {
    const text=String(value||"").trim().toUpperCase().replace(/\s+/g," ");
    if (!text) return defaultLines;
    const lines=text.split("/").map(line=>line.trim());
    if(lines.length===1 && text.length>9) {
      const breaks=[...text].map((char,i)=>char===" "?i:-1).filter(i=>i>0&&i<=9&&text.length-i-1<=9);
      if(breaks.length) lines.splice(0,1,text.slice(0,breaks.at(-1)),text.slice(breaks.at(-1)+1));
    }
    return lines.length<=2&&lines.every(line=>/^[A-Z ]{1,9}$/.test(line)) ? lines : null;
  }
  function render(preview, selections, wording, colour) {
    const lines=lettering(wording);
    const byPart=Object.fromEntries(selections.partSelections.map(({part,colour})=>[part,colour]));
    const id=preview.id+"-wall";
    const colours={
      background:colour(selections.mainColour),
      lettering:colour(byPart.Lettering||"Red"),
      tree:colour(byPart["Christmas tree"]||"Green"),
      details:colour(byPart["Decorative details"]||"Green"),
      accent:colour(selections.accentColour==="No Color"?(byPart["Christmas tree"]||"Green"):(selections.accentColour||"Red")),
      trunk:"#834321"
    };
    const bead=(kind,x,y)=>`<use href="#${id}-bead" x="${x}" y="${y}" fill="${colours[kind]}"/>`;
    // Fixed construction coordinates traced visually from the approved front view.
    // The lettering uses its own smaller bead rows, as in the reference.
    const treeRows=[
      [8,10,"AAA"],[7,10,"AAAA"],
      [8,11,"TTTT"],[7,12,"TTTATT"],[8,11,"TBTT"],
      [6,13,"TATTTATT"],[7,12,"TTTTTT"],[5,14,"TTTATTTBTT"],
      [6,13,"TTTTTTTT"],[4,15,"TTATTBTTTATT"],[5,14,"TTTTTTTTTT"],
      [3,16,"TTTBTTTATTBTTT"],[4,15,"TTTTKKKKTTTT"],[8,11,"KKKK"]
    ];
    const panel=[];
    for(let y=0;y<23;y++){
      for(let x=0;x<20;x++){
        if(y>=1&&y<=7&&x>0&&x<19) continue;
        const row=treeRows[y-8];
        const code=row&&x>=row[0]&&x<=row[1]?row[2][x-row[0]]:"B";
        panel.push(bead({T:"tree",A:"accent",K:"trunk",B:"background"}[code]||"background",x*47,y*39));
      }
    }
    const shown=lines||defaultLines;
    const words=[0,1].map(row=>{
      const line=shown[row]||"";
      const span=row===0?68:54;
      const start=Math.floor((span-(line.length*6-1))/2);
      const letteringCells=new Set();
      [...line].forEach((letter,i)=>alphabet[letter].forEach((bits,y)=>{
        for(let x=0;x<5;x++) if(bits&(16>>x)) letteringCells.add((start+i*6+x)+span*y);
      }));
      const band=[];
      for(let y=0;y<5;y++) for(let x=0;x<span;x++){
        let kind=letteringCells.has(x+span*y)?"lettering":"background";
        if(row===0){
          const edge=Math.min(x,span-1-x);
          if(edge<=6&&Math.abs(edge-3)+Math.abs(y-2)<=3) kind=edge===3&&y>=2?"accent":"details";
        }
        band.push(bead(kind,x*47,y*39));
      }
      return `<g data-layer="lettering-${row}" transform="translate(47 ${39+row*136}) scale(${18/span} .697436)">${band.join("")}</g>`;
    }).join("");
    const fringe=Array.from({length:17},(_,i)=>{
      const x=188+i*56.1;
      const strands=[18,42,66,89,111].map(y=>`<rect x="${x-8}" y="${1083+y}" width="16" height="21" rx="7" fill="#ffedc9"/>`).join("");
      return `<path d="M${x} 1073V1209" stroke="#d4a871" stroke-width="5"/>${strands}`;
    }).join("");
    preview.className="home-preview-beads wall-hanging-custom-preview";
    preview.dataset.design=product.slug;
    preview.dataset.previewMode="wall-hanging";
    preview.innerHTML=`<svg viewBox="0 0 1254 1254" role="img" aria-label="Approximate customized wall hanging beadwork"><defs><g id="${id}-bead"><rect x="1" y="1" width="45" height="37" rx="13" stroke="#20150c" stroke-opacity=".24"/><path d="M9 14Q9 7 21 7" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g><linearGradient id="${id}-wood" x2="0" y2="1"><stop stop-color="#fbe3ac"/><stop offset=".55" stop-color="#d89a51"/><stop offset="1" stop-color="#a45d31"/></linearGradient></defs><g data-layer="dowel"><path d="M246 140L448 0M1000 140L804 0" stroke="#e8c58d" stroke-width="14" fill="none"/><rect x="118" y="114" width="1032" height="68" rx="24" fill="url(#${id}-wood)"/><path d="M229 178l29-82m26 82l-26-82m720 83l17-83m29 79l-29-79" stroke="#e9c493" stroke-width="9"/></g><g data-layer="panel" transform="translate(162 188)">${panel.join("")}</g><g transform="translate(162 188)">${words}</g><g data-layer="fringe">${fringe}</g></svg><p class="custom-preview-caption">${lines?"Design preview":"Default lettering shown until your wording fits."}</p>`;
  }
  const api={product,lettering,render};
  if(typeof module==="object") module.exports=api;
  else root.FOREVER_BEADED_WALL_HANGING=api;
})(typeof window==="object"?window:null);
