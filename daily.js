function dailyBoard(day){
  let seed=day+721;
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const board=Array(16).fill(null);
  for(let step=0;step<16;step++){
    const choices=[];
    board.forEach((cell,i)=>{
      if(cell!==null)return;
      for(let d=0;d<4;d++)if(canExit(board,i,d)){
        board[i]=d;
        if(board.every((v,j)=>v!==null||[0,1,2,3].some(dir=>canExit(board,j,dir))))choices.push([i,d]);
        board[i]=null;
      }
    });
    const [i,d]=choices[Math.floor(random()*choices.length)];
    board[i]=d;
  }
  return board;
}
function canExit(board,i,d){
  const step=[-4,1,4,-1][d];
  for(let at=i;at+step>=0&&at+step<16;at+=step){
    if(d===1&&at%4===3||d===3&&at%4===0)break;
    if(board[at+step]!==null)return false;
  }
  return true;
}
