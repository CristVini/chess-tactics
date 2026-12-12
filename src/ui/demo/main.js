import {
  GameLayout, TopBar, GameBoard, Shop, Reserve, BattleLog,
  Panel, StatGrid, UnitCard, UnitStats, SectionLabel, Button
} from "../src/index.js";

const units = {
  pawn: { id:"p1", type:"pawn", side:"white", name:"Soldado", level:1, art:"♟", stats:{hp:60,maxHp:60,atk:12,def:5,spd:7} },
  knight: { id:"n1", type:"knight", side:"white", name:"Cavaleiro", level:1, art:"♞", stats:{hp:90,maxHp:90,atk:20,def:8,spd:10} },
  bishop: { id:"b1", type:"bishop", side:"white", name:"Oráculo", level:1, art:"✧", stats:{hp:75,maxHp:75,atk:16,def:7,spd:8} },
  rook: { id:"r1", type:"rook", side:"white", name:"Guardião", level:2, art:"♜", stats:{hp:130,maxHp:130,atk:22,def:15,spd:5} },
  queen: { id:"q1", type:"queen", side:"white", name:"Soberana", level:1, art:"♛", stats:{hp:150,maxHp:150,atk:28,def:12,spd:9} }
};

const board = Array.from({length:8}, () => Array(8).fill(null));
const put = (r,c,type,side) => board[r][c] = { ...units[type], id:`${side}-${type}-${r}${c}`, side };
[
  [0,0,"rook","black"],[0,1,"knight","black"],[0,2,"bishop","black"],[0,3,"queen","black"],[0,4,"king","black"],[0,5,"bishop","black"],[0,6,"knight","black"],[0,7,"rook","black"],
  [1,0,"pawn","black"],[1,1,"pawn","black"],[1,2,"pawn","black"],[1,3,"pawn","black"],[1,4,"pawn","black"],[1,5,"pawn","black"],[1,6,"pawn","black"],[1,7,"pawn","black"],
  [3,3,"pawn","white"],[6,0,"pawn","white"],[6,1,"pawn","white"],[6,2,"pawn","white"],[6,4,"pawn","white"],[6,5,"pawn","white"],[6,6,"pawn","white"],[6,7,"pawn","white"],
  [7,0,"rook","white"],[7,1,"knight","white"],[7,2,"bishop","white"],[7,3,"queen","white"],[7,4,"king","white"],[7,5,"bishop","white"],[7,6,"knight","white"],[7,7,"rook","white"]
].forEach(([r,c,t,s]) => put(r,c,t,s));

let selected = {row:3,col:3};
let theme = "dark";

const left = Panel({
  title:"SEU EXÉRCITO", kicker:"JOGADOR 01",
  children: [
    (() => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:10px;margin-bottom:14px";
      const avatar = document.createElement("div");
      avatar.className = "ct-unit-art"; avatar.textContent = "♛";
      const copy = document.createElement("div");
      copy.innerHTML = "<strong style='font-size:13px'>Comandante</strong><div style='font-size:10px;color:var(--ct-muted);margin-top:4px'>Reino do Alvorecer</div>";
      row.append(avatar,copy); return row;
    })(),
    StatGrid({stats:[
      {label:"MOEDAS",value:"24 ◈",gold:true},
      {label:"UNIDADES",value:"11 / 16"},
      {label:"VITÓRIAS",value:"08"},
      {label:"DERROTAS",value:"03"}
    ]}),
    SectionLabel("UNIDADE SELECIONADA"),
    UnitCard({unit:units.rook, selected:true}),
    SectionLabel("ATRIBUTOS"),
    UnitStats({stats:units.rook.stats})
  ]
});
left.classList.add("ct-left-panel");

const center = document.createElement("div");
const boardMount = document.createElement("div");
center.appendChild(boardMount);
const bottom = document.createElement("div");
bottom.className = "ct-bottom-panels";
bottom.append(
  Shop({
    currency:24,
    items:[
      {id:"pawn",type:"pawn",name:"Soldado",price:3,art:"♟"},
      {id:"knight",type:"knight",name:"Cavaleiro",price:6,art:"♞"},
      {id:"bishop",type:"bishop",name:"Oráculo",price:6,art:"✧"},
      {id:"rook",type:"rook",name:"Guardião",price:8,art:"♜"},
      {id:"queen",type:"queen",name:"Soberana",price:10,art:"♛"}
    ],
    onBuy:item => alert(`Evento de compra emitido: ${item.name}. O Game Core deve validar a compra.`)
  }),
  Reserve({
    slots:[
      {unit:units.pawn},{unit:units.pawn},{unit:units.knight},
      {unit:null},{unit:null},{unit:null},{unit:null},{unit:null}
    ],
    capacity:8,
    onSelect:(unit,index)=>console.info("Reserva selecionada",unit,index)
  })
);
center.appendChild(bottom);

const right = document.createElement("aside");
right.className = "ct-panel ct-right-panel";
const enemy = Panel({
  title:"ESTADO DA PARTIDA",kicker:"AO VIVO",
  children:[
    (()=>{const row=document.createElement("div");row.className="ct-enemy-row";row.innerHTML="<div class='ct-enemy-avatar'>☠</div><div><div class='ct-enemy-name'>Senhor das Sombras</div><div class='ct-enemy-sub'>Reino das Sombras · IA Normal</div></div>";return row;})(),
    SectionLabel("FASE ATUAL"),
    (()=>{const box=document.createElement("div");box.className="ct-stat";box.innerHTML="<strong style='font-size:11px'>Planejamento estratégico</strong><div style='font-size:10px;color:var(--ct-muted);margin-top:5px'>Selecione uma unidade e escolha seu próximo movimento.</div>";return box;})(),
    Button({label:"Confirmar turno →",variant:"primary",full:true,onClick:()=>alert("O Game Core deve validar e avançar a fase.")})
  ]
});
const log = BattleLog({
  entries:[
    {icon:"⚔",message:"Cavaleiro derrotou um Soldado inimigo.",time:"Turno 05 · +2 moedas"},
    {icon:"◈",message:"Você recebeu 2 moedas pela vitória.",time:"Turno 05 · Economia"},
    {icon:"⬆",message:"Dois Soldados foram combinados.",time:"Turno 04 · Reserva"}
  ],
  onViewAll:()=>alert("Abrir tela de histórico")
});
right.append(enemy,log);

const nav = document.createElement("nav");
["♟ Tabuleiro","♜ Exército","◈ Loja","☰ Histórico"].forEach((label,i)=>{
  const b=document.createElement("button");b.textContent=label;if(i===0)b.classList.add("active");nav.appendChild(b);
});

function renderBoard() {
  boardMount.replaceChildren(GameBoard({
    board,
    selectedSquare:selected,
    legalMoves:[{row:4,col:3},{row:4,col:4},{row:2,col:3}],
    lastMove:{from:{row:6,col:3},to:{row:3,col:3}},
    onSquareSelect:(square,piece)=>{selected=square;console.log("Seleção solicitada ao app:",square,piece);renderBoard();}
  }));
}
renderBoard();

const app = GameLayout({
  title:"O Cerco das Terras Antigas",
  eyebrow:"CAMPO DE BATALHA · TURNO 06",
  turnLabel:"● SEU TURNO · Planejamento",
  topbar:TopBar({coins:24,match:"0018",difficulty:"NORMAL",onThemeToggle:()=>{
    theme=theme==="dark"?"light":"dark";document.documentElement.dataset.theme=theme;
  },onSettings:()=>alert("Abrir configurações")}),
  left,center,right,mobileNav:nav
});
document.querySelector("#app").replaceChildren(app);
