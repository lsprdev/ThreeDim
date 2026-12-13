import Foundation
import CoreGraphics
import CoreText
let items = try! JSONSerialization.jsonObject(with:Data(contentsOf:URL(fileURLWithPath:"captions.json"))) as! [[Any]]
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
for frame in 0..<840 {
 autoreleasepool {
 var n=0
 while n<bytes {let r=fread(target+n,1,bytes-n,stdin); if r==0 {exit(2)};n+=r}
 let t=Double(frame)/24
 if t<4.7 {
  let a=min(1,max(0,min((t-0.3)*3.5,(4.7-t)*3)))
  ctx.setAlpha(a)
  rect(124,816,6,104,red)
  type("BICESTER",157,866,"AvenirNext-Bold",66,4,paper,false,true)
  type("OXFORDSHIRE, INGLATERRA",160,822,"Menlo-Bold",23,3,paper,false,true)
  ctx.setAlpha(1)
 }
 if t>4.86 && t<9.94 {
 ctx.setAlpha(min(0.74,(t-4.86)*3))
 type("RECONSTITUIÇÃO ARTÍSTICA",118,985,"Menlo-Bold",21,2.6,paper,false,true)
 ctx.setAlpha(1)
 }
 if t>33.25{
 let p=(t-33.25)/1.75,alpha=min(1,(1-p)*6)
 rect(0,0,1920,1080,CGColor(red:0.013,green:0.021,blue:0.033,alpha:1))
 let shift=sin(40*p)*max(0,1-9*p)*12
 ctx.setAlpha(alpha)
 type("THE",960+shift,742,"HelveticaNeue-Bold",43,19,paper,true)
 type("ROCKSTAR",960-shift,510,"AvenirNextCondensed-Heavy",265,1+5*p,paper,true)
 type("HACKER",960+shift,302,"AvenirNextCondensed-Heavy",265,2+5*p,red,true)
 rect(510-19*p,757,311+19*p,2,red);rect(1099,757,311+19*p,2,red)
 if frame==800||frame==805 {
  rect(448,523+shift,788,6,CGColor(gray:0,alpha:1))
  rect(891,365-shift,730,3,red)
 }
 ctx.setAlpha(1)
 }else if let cap=items.first(where:{($0[0] as! Double)<=t && ($0[1] as! Double)>t}){
 type(cap[2] as! String,960,89,"AvenirNext-DemiBold",51,0,paper,true,true)
 }
 fwrite(target,1,bytes,stdout)
 }
}
