import Foundation
import CoreGraphics
import CoreText
let w=720,h=1280,bytes=w*h*4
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
  ctx.setLineWidth(5)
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
let alt=CommandLine.arguments.count>1
let accent=alt ? CGColor(red:0.991,green:0.803,blue:0.187,alpha:1) : CGColor(red:1,green:0.212,blue:0.165,alpha:1)
let dim=CGColor(gray:0.02,alpha:0.77)
let font="AvenirNextCondensed-Heavy"
let mid=341.0
func fade(_ v:Double)->Double{let u=max(0,min(1,v));return 1-pow(1-u,3)}
func caption(_ a:String,_ b:String,_ dt:Double,_ transition:Double,_ size:Double=77) {
 let y=364.0-14*(1-fade(dt*5))
 let pop=fade((dt-transition)*8)
 if alt {
  let active=pop>0.25
  let shown=active ? b : a
  let scale:Double=shown.count>9 ? 68 : 86
  let wd=min(274,Double(shown.count)*(scale*0.23)+28)
  rect(mid-wd,355,wd*2,107,dim)
  type(shown,mid,378,font,scale,0.1,active ? accent : paper,true)
  return
 }
 let line=1.0+0.05*sin(pop*Double.pi)
 type(a,mid,y+82,font,size*0.86,0.8,paper,true,true)
 type(b,mid,y,font,size*line,1.0,pop>0.18 ? accent : paper,true,true)
}
for frame in 0..<300 {
 autoreleasepool {
 var n=0
 while n<bytes {let r=fread(target+n,1,bytes-n,stdin); if r==0 {exit(2)};n+=r}
 let t=Double(frame)/30
 if t<1.8 {
  let k=fade(t*6.5)
  rect(mid-130,1046,260,44,dim)
  type("INGLATERRA",mid,1059,"Menlo-Bold",23,3,paper,true)
  type(alt ? "O VAZAMENTO" : "QUEM VAZOU",mid,505-14*(1-k),font,alt ? 81 : 91,0.4,paper,true,true)
  type(alt ? "DE GTA VI" : "GTA VI?",mid,363-9*(1-k),font,alt ? 130 : 157,0.7,accent,true,true)
 }else if t<4.94{
  let w=239*fade((t-1.8)*3.5)
  rect(mid-w,484,w*2,4,accent)
  type("SETEMBRO DE",mid,420,font,57,2,paper,true,true)
  type("2022",mid,317,font,111,3,accent,true,true)
 }else if t<6.97{
  caption("NESSE QUARTO","DE HOTEL,",t-4.93,1.03,70)
 }else if t<7.77{
  caption("A POLÍCIA","PROTEGIA",t-6.97,0.26,77)
 }else if t<8.52{
  type("UM GAROTO",mid,384+14*fade((t-7.77)*5),font,84,1,paper,true,true)
 }else{
  if alt {
   type("DE 17 ANOS.",mid,370,font,91,0.5,accent,true,true)
  }else{
   caption("DE","17 ANOS.",t-8.5,0.03,99)
  }
 }
 if t>4.94 && t<6.95 {type("RECONSTITUIÇÃO",mid,1062,"Menlo-Bold",19,2.1,paper,true,true)}
 if t>9.77{ rect(0,0,720,1280,CGColor(gray:0.007,alpha:fade((t-9.77)*4.36))) }
 fwrite(target,1,bytes,stdout)
 }
}
