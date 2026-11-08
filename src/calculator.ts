// Deliberately parses only arithmetic. No JavaScript evaluation or Function constructor.
export function calculate(expression: string): number {
  const source=expression.replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-').replace(/\s/g,'');
  if(!source || /[^\d.+*/()%\-]/.test(source))throw new Error('Invalid expression');
  let pos=0;
  const factor=():number=>{
    let value:number;
    if(source[pos]==='+'){pos++;return factor();}
    if(source[pos]==='-'){pos++;return -factor();}
    if(source[pos]==='('){pos++;value=sum();if(source[pos++]!==')')throw new Error('Missing closing parenthesis');}
    else {const match=source.slice(pos).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!match)throw new Error('Enter a number');pos+=match[0].length;value=Number(match[0]);}
    while(source[pos]==='%'){value/=100;pos++;}
    return value;
  };
  const product=():number=>{let n=factor();while(source[pos]==='*'||source[pos]==='/'){const op=source[pos++];const next=factor();if(op==='/'&&next===0)throw new Error('Cannot divide by zero');n=op==='*'?n*next:n/next;}return n;};
  const sum=():number=>{let n=product();while(source[pos]==='+'||source[pos]==='-'){const op=source[pos++];const next=product();n=op==='+'?n+next:n-next;}return n;};
  const result=sum();if(pos!==source.length||!Number.isFinite(result))throw new Error('Invalid expression');return Number(result.toPrecision(14));
}
