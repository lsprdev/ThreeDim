import Foundation
import CoreGraphics
import CoreText
let items = try! JSONSerialization.jsonObject(with:Data(contentsOf:URL(fileURLWithPath:"legendas.json"))) as! [[Any]]
let w=1920,h=1080,bytes=w*h*4
let target=UnsafeMutableRawPointer.allocate(byteCount:bytes,alignment:64)
let ctx=CGContext(data:target,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
let paper=CGColor(red:0.948,green:0.954,blue:0.957,alpha:1),red=CGColor(red:0.95,green:0.092,blue:0.095,alpha:1)
func rect(_ x:Double,_ y:Double,_ width:Double,_ height:Double,_ c:CGColor){
 ctx.setFillColor(c)
 ctx.fill(CGRect(x:x,y:y,width:width,height:height))
}
func type(_ str:String,_ x:Double,_ y:Double,_ face:String,_ sz:Double,_ spacing:Double,_ color:CGColor,_ center:Bool=false,_ stroke:Bool=false){
 let ft=CTFontCreateWithName(face as CFString,sz,nil)
 let attrs:[NSAttributedString.Key:Any]=[NSAttributedString.Key(kCTFontAttributeName as String):ft,NSAttributedString.Key(kCTKernAttributeName as String):spacing, NSAttributedString.Key(kCTForegroundColorFromContextAttributeName as String):true]
 let line=CTLineCreateWithAttributedString(NSAttributedString(string:str,attributes:attrs))
 let width=CTLineGetTypographicBounds(line,nil,nil,nil)
 let p=CGPoint(x:center ? x-(width-spacing)/2 : x,y:y)
 ctx.saveGState()
 if stroke {
  ctx.setLineWidth(3.5)
  ctx.setLineJoin(.round)
  ctx.setStrokeColor(CGColor(gray:0,alpha:0.63))
  ctx.setShadow(offset:CGSize(width:0,height:-3),blur:6,color:CGColor(gray:0,alpha:1))
  ctx.textPosition=p
  ctx.setTextDrawingMode(.stroke)
  CTLineDraw(line,ctx)
 }
 ctx.setTextDrawingMode(.fill)
 ctx.setFillColor(color)
 ctx.textPosition=p
 CTLineDraw(line,ctx)
 ctx.restoreGState()
}
struct Timeline:Decodable{
 struct Shot:Decodable{let id:Int,start:Int,end:Int}
 let shots:[Shot]
}
let timeline=try! JSONDecoder().decode(Timeline.self,from:Data(contentsOf:URL(fileURLWithPath:"montagem.json")))
let cards:[Int:(String,String,Double,Double)] = [
 11:("GTA V","SETEMBRO DE 2013",0.45,4.95),
 12:("165 MILHÕES","CÓPIAS DISTRIBUÍDAS  /  2022",3.01,7.63),
 16:("04 FEV 2022","COMUNICADO DA ROCKSTAR",0.58,4.6),
 18:("GTAFORUMS","18 SET 2022   /   DOMINGO",0.52,4.61),
 19:("teapotuberhacker","AUTOR DA PUBLICAÇÃO",1.68,5.05),
 20:("90 VÍDEOS","CERCA DE 50 MINUTOS",3.12,6.84),
 22:("VICE CITY","ILUSTRAÇÃO CONCEITUAL",1.8,5.52),
 24:("19 SET 2022","CONFIRMAÇÃO DA ROCKSTAR",0.24,4.46),
 25:("OXFORDSHIRE","INGLATERRA",2.31,5.36),
 26:("ARION KURTAJ","17 ANOS  /  2022",0.83,5.31),
 27:("LAPSUS$","GRUPO DE EXTORSÃO",1.2,5.38),
 29:("US$ 2,8 MILHÕES","CUSTOS SUPERIORES A ESSE VALOR  /  UBER",2.54,6.92),
 31:("BICESTER","OXFORDSHIRE, INGLATERRA",1.08,5.64),
 35:("FIRE TV STICK","DISPOSITIVO DE STREAMING",4.47,7.54),
 37:("MENSAGEM INTERNA","RECONSTITUIÇÃO ARTÍSTICA",0.71,4.9),
 40:("SET 2022","NOVA PRISÃO",0.31,3.99),
 42:("US$ 5 MILHÕES","RECUPERAÇÃO  /  ROCKSTAR GAMES",1.97,6.84),
 43:("2023","TRIBUNAL DE SOUTHWARK",0.2,4.35),
 45:("DEZ 2023","ORDEM DE INTERNAÇÃO",0.47,4.91),
 46:("JAN 2026","FIM DA INTERNAÇÃO AUTORIZADO",0.32,4.41),
 47:("16 NOV 2026","CONFISSÃO  /  SEIS ACUSAÇÕES",0.32,5.83),
 48:("GTA VI","19 NOV 2026  /  LANÇAMENTO",0.39,4.12),
 49:("7 ANOS","23 NOV 2026  /  SENTENÇA INICIAL",1.16,4.8),
 50:("6 ANOS","04 DEZ 2026  /  PENA REVISTA",0.86,5.25)
]
let first=Int(CommandLine.arguments[1])!,last=Int(CommandLine.arguments[2])!
let shade=CGColor(gray:0.016,alpha:0.72)
let stamp=CGColor(red:0.98,green:0.27,blue:0.22,alpha:1)
func ramp(_ v:Double)->Double{let q=min(1,max(0,v));return q*q*(3-2*q)}
for frame in first..<last{
 autoreleasepool{
  var n=0
  while n<bytes {let r=fread(target+n,1,bytes-n,stdin);if r==0{exit(2)};n+=r}
  let t=Double(frame)/24
  let shot=timeline.shots.first(where:{$0.end>frame})!
  let id=shot.id,dt=Double(frame-shot.start)/24
  if let (main,sub,a,b)=cards[id],dt>=a,dt<b{
   let amount=ramp((dt-a)*3.45),opacity=amount*ramp((b-dt)*3.78)
   let x=128-(1-amount)*32
   let y:Double=(id==27 || id==25 || id==31 || id==43 || id==50) ? 321 : 836
   ctx.setAlpha(opacity)
   let w1=Double(main.count)*(id==19 ? 36 : 42)
   let w2=Double(sub.count)*14.6
   let width=max(w1,w2)+81
   rect(x,y-22,width,148,shade)
   rect(x,y-22,7,148,red)
   type(main,x+30,y+36,id==19 ? "Menlo-Bold" : "AvenirNextCondensed-Heavy",id==19 ? 53 : 71,id==19 ? 0 : 1.2,paper)
   type(sub,x+32,y,"Menlo-Bold",21,1.8,paper)
   ctx.setAlpha(1)
  }
  if id==38{
   let progress=Double(frame-shot.start)/Double(shot.end-shot.start)
   let a=ramp(dt*4)*ramp((1-progress)*13)
   ctx.setAlpha(a)
   type("24",960,515,"AvenirNextCondensed-Heavy",268,0,paper,true)
   type("HORAS",960,408,"Menlo-Bold",52,13,stamp,true)
   ctx.setAlpha(1)
  }
  if let cap=items.first(where:{($0[0] as! Double)<=t && ($0[1] as! Double)>t}){
   type(cap[2] as! String,960,89,"AvenirNext-DemiBold",51,0,paper,true,true)
  }
  fwrite(target,1,bytes,stdout)
 }
}
