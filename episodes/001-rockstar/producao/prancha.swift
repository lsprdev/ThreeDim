import Foundation
import CoreGraphics
import CoreText
import ImageIO

// Run from producao. The review build supplies the ordered labels on stdin.
let labels = try JSONDecoder().decode([String].self, from: FileHandle.standardInput.readDataToEndOfFile())
let width = 1980, height = 128 + ((labels.count + 3) / 4) * 354 + 14
let context = CGContext(data:nil,width:width,height:height,bitsPerComponent:8,bytesPerRow:width*4,
    space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
let paper = CGColor(gray:0.953,alpha:1)
let muted = CGColor(red:0.69,green:0.72,blue:0.77,alpha:1)
let red = CGColor(red:1,green:0.32,blue:0.31,alpha:1)
context.setFillColor(CGColor(red:0.047,green:0.055,blue:0.07,alpha:1))
context.fill(CGRect(x:0,y:0,width:width,height:height))
context.interpolationQuality = .high

@discardableResult
func label(_ s:String, _ x:Int,_ y:Int, _ font:String, _ size:Double,_ color:CGColor, right:Bool = false) -> Int {
    let attrs:[NSAttributedString.Key:Any] = [
        NSAttributedString.Key(kCTFontAttributeName as String): CTFontCreateWithName(font as CFString,size,nil),
        NSAttributedString.Key(kCTForegroundColorFromContextAttributeName as String):true]
    let line = CTLineCreateWithAttributedString(NSAttributedString(string:s,attributes:attrs))
    let advance = Int(CTLineGetTypographicBounds(line,nil,nil,nil).rounded())
    context.setFillColor(color)
    context.textPosition = CGPoint(x:right ? x-advance : x,y:height-y)
    CTLineDraw(line,context)
    return x+advance
}

let title = "AvenirNextCondensed-Heavy"
let start = label("THE ROCKSTAR",40,79,title,54,paper)
label("HACKER",start+11,79,title,54,red)
label("ABERTURA   /   REVISÃO DE ASSETS",width-40,73,"Menlo-Bold",22,muted,right:true)
for (i,name) in labels.enumerated() {
    let id = String(format:"%02d",i+1)
    let source = CGImageSourceCreateWithURL(URL(fileURLWithPath:"../assets/modelo/"+id+".jpg") as CFURL,nil)!
    let image = CGImageSourceCreateImageAtIndex(source,0,nil)!
    let x = 40 + (i%4)*480, y = 122 + (i/4)*354
    context.draw(image,in:CGRect(x:x,y:height-y-288,width:460,height:288))
    label(id,x+1,y+324,"Menlo-Bold",22,red)
    label(name,x+46,y+324,"AvenirNext-DemiBold",26,paper)
}
let file = URL(fileURLWithPath:"../assets/prancha.jpg") as CFURL
let dst = CGImageDestinationCreateWithURL(file,"public.jpeg" as CFString,1,nil)!
CGImageDestinationAddImage(dst,context.makeImage()!,[kCGImageDestinationLossyCompressionQuality:0.94] as CFDictionary)
guard CGImageDestinationFinalize(dst) else { exit(1) }
