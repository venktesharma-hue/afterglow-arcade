using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading;

// An alpha-composited, non-activating companion. No service, start-up entry or global hooks.
class Miso : Form {
 [StructLayout(LayoutKind.Sequential, Pack=1)] struct Blend { public byte op,flags,alpha,format; }
 [DllImport("user32.dll",SetLastError=true)] static extern bool UpdateLayeredWindow(IntPtr h,IntPtr dest,ref Point pt,ref Size size,IntPtr src,ref Point origin,int color,ref Blend blend,int flags);
 [DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
 [DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr dc, IntPtr obj);
 [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr obj);
 [DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr dc);
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 protected override CreateParams CreateParams {get{var p=base.CreateParams;p.ExStyle|=0x80000|0x80|0x08000000;return p;}}
 protected override bool ShowWithoutActivation {get{return true;}}
 const int W=260,H=220;
 static Color C(string s){return ColorTranslator.FromHtml("#"+s);}
 static Graphics g;
 static string ink="492637";
 static void oval(string c,float x,float y,float w,float h,float line=0){
  using(var b=new SolidBrush(C(c)))g.FillEllipse(b,x,y,w,h);
  if(line>0)using(var p=new Pen(C(ink),line))g.DrawEllipse(p,x,y,w,h);
 }
 static void curve(string c,float line,params float[] a){
  PointF[] pts=new PointF[a.Length/2];
  for(int i=0;i<pts.Length;i++)pts[i]=new PointF(a[i*2],a[i*2+1]);
  using(var p=new Pen(C(c),line){StartCap=LineCap.Round,EndCap=LineCap.Round,LineJoin=LineJoin.Round})g.DrawBeziers(p,pts);
 }
 static void shape(string c,string end,float line,params float[] a){
  PointF[] pts=new PointF[a.Length/2];
  for(int i=0;i<pts.Length;i++)pts[i]=new PointF(a[i*2],a[i*2+1]);
  using(var path=new GraphicsPath()){
   path.AddBeziers(pts);path.CloseFigure();
   using(var b=new LinearGradientBrush(path.GetBounds(),C(c),C(end),90))g.FillPath(b,path);
   if(line>0)using(var pen=new Pen(C(ink),line){LineJoin=LineJoin.Round})g.DrawPath(pen,path);
  }
 }
 static float S(double v){return (float)Math.Sin(v);}
 // idle, walk, joy, nap, snack, carried
 static void PaintPet(Graphics ctx,int state,double t,bool blink){
  g=ctx;g.SmoothingMode=SmoothingMode.AntiAlias;g.PixelOffsetMode=PixelOffsetMode.HighQuality;
  bool walk=state==1,joy=state==2,nap=state==3,eat=state==4,up=state==5;
  float s=S(t),step=walk?s*9:0,bob=walk?-Math.Abs(step)*.6f:joy?-13*Math.Abs(s):eat?S(3*t)*3:nap?s*1.5f:s*2.5f;
  if(!up)for(int i=0;i<9;i++)using(var b=new SolidBrush(Color.FromArgb(7,29,16,34)))g.FillEllipse(b,35+5*i,183+i,188-10*i,24-2*i);
  var all=g.Save();
  g.TranslateTransform(0,bob);
  if(nap){g.TranslateTransform(0,60);g.ScaleTransform(1,.7f);}
  var save=g.Save();g.TranslateTransform(83,158);g.RotateTransform((nap? -22:0)+s*10);g.TranslateTransform(-83,-158);
  shape("ffbf4c","ef6a29",4,98,169,75,203,14,180,19,130,20,111,29,94,21,74,56,80,74,108,70,133,69,149,95,133,98,169);
  shape("fff9dc","ffdf9f",0,21,128,23,105,30,101,24,77,48,83,66,106,67,120,57,113,54,111,51,108,50,114,49,118,49,122,38,114,37,113,37,113,36,121,25,125,21,128);
  g.Restore(save);
  oval("ea752c",78,118,113,69,4);
  oval("ffdb99",117,135,75,50,3);
  for(int i=-1;i<=1;i+=2){
   float y=171+i*step*.44f-(walk?bob:0)+(up?7:0);
   oval("fff1cb",125+35*i+i*step,y,33,22,4);
   oval("fffefa",133+35*i+i*step,y+5,9,4);
  }
  shape("40efcf","069e99",4,85,126,104,117,157,111,183,123,198,134,174,154,146,154,117,155,83,151,85,126);
  shape("68ffdd","07949d",3,105,140,104,165,68,171,49,154+s*4,66,153,65,134,94,132,102,129,108,133,105,140);
  oval("ffc332",147,143,19,19,3);oval("fffdbc",152,146,6,6);curve(ink,2,155,155,156,155,157,155,158,155);
  save=g.Save();g.TranslateTransform(142,93+(nap?29:eat?6:0));g.RotateTransform(joy?s*6:nap?-8:s*2);g.TranslateTransform(-142,-93);
  shape("ffce64","f5812c",4,75,87,65,58,68,24,76,21,88,17,112,34,124,48,141,42,160,44,170,47,184,30,204,16,213,24,219,29,222,62,214,87,232,105,216,133,194,137,187,142,174,144,143,144,104,145,80,140,66,124,55,113,59,98,75,87);
  shape("ff8b80","ffb189",0,82,71,78,55,76,34,82,33,89,32,101,42,110,53,99,56,89,64,82,71);
  shape("ff8b80","ffb189",0,184,54,192,43,207,30,209,36,212,45,211,58,206,73,199,63,190,58,184,54);
  shape("fff9e1","ffecbf",0,64,109,73,101,96,94,123,108,139,94,159,95,168,107,199,95,213,102,220,107,218,135,183,142,144,142,104,142,67,135,64,109);
  curve("ffe49b",6,125,54,127,59,127,61,129,62);curve("ffe49b",7,142,52,142,56,142,59,142,63);curve("ffe49b",6,159,54,158,57,157,60,156,62);
  for(int i=-1;i<=1;i+=2){
   int x=146+i*36;
   if(joy||nap||blink||eat)curve(ink,5,x-10,96,x-5,nap?104:85,x+5,nap?104:85,x+10,96);
   else {oval("342136",x-11,78,23,28);oval("985136",x-6,96,13,7);oval("ffffff",x-7,81,10,11);oval("fffbed",x+4,93,4,4);}
   oval("ff9880",135+52*i,105,21,10);
   curve("fff4bb",2,141+52*i,109,142+52*i,108,142+52*i,108,143+52*i,107);
  }
  if(joy||eat||up)oval("e05462",138,110,16,13,3);
  if(nap)oval(ink,141,111,9,6);
  else curve(ink,3.4f,134,109,135,115,144,115,146,107,148,115,157,115,159,109);
  oval(ink,141,102,10,6);
  g.Restore(save);
  if(eat){
   oval("ee4256",122,132,47,41,3);oval("58d789",144,124,20,11,2);oval("fffaba",130,141,8,9);
   oval("fff0c8",104,144,27,25,3);oval("fff0c8",161,144,27,25,3);
  }
  g.Restore(all);
  if(joy||nap)for(int i=0;i<3;i++){
   float x=15+i*104,y=62-((float)(t/(2*Math.PI)*55)+i*17)%55;
   if(nap){using(var f=new Font("Segoe UI",15,FontStyle.Bold))using(var b=new SolidBrush(C("55dcdf")))g.DrawString("z",f,b,197+i*17,y);}
   else shape("ff94aa","ff3863",2,x,y,x-20,y-16,x-3,y-22,x,y-13,x+6,y-23,x+19,y-13,x,y);
  }
 }
 int mode=0,face=1; double x,y,goal,until,actionEnd,phase,prev;
 float scale=0.64f;
 bool held,moved; Point anchor,mouse;
 int action;
 Random rand=new Random(); Stopwatch clock=Stopwatch.StartNew();
 System.Windows.Forms.Timer timer=new System.Windows.Forms.Timer();
 ContextMenuStrip menu=new ContextMenuStrip();
 Rectangle area;
 Miso(){
  Text="Miso";ShowInTaskbar=false;TopMost=true;FormBorderStyle=FormBorderStyle.None;
  area=Screen.FromPoint(Cursor.Position).WorkingArea;
  x=area.Right-255;y=area.Bottom-H*scale+12;
  menu.Items.Add("Miso   /   Desktop fox").Enabled=false;
  menu.Items.Add("Give a berry",null,delegate{Play(4,2.5);});
  menu.Items.Add("Play",null,delegate{Play(2,1.7);});
  menu.Items.Add(new ToolStripSeparator());
  string[] names={"Wander","Follow cursor","Stay here","Sleep"};
  for(int i=0;i<4;i++){int j=i;menu.Items.Add(names[i],null,delegate{mode=j;until=actionEnd=0;});}
  menu.Opening+=delegate{for(int i=0;i<4;i++)((ToolStripMenuItem)menu.Items[4+i]).Checked=i==mode;};
  var size=new ToolStripMenuItem("Size");
  foreach(float factor in new float[]{.43f,.64f,1f}){float k=factor;size.DropDownItems.Add(k<.5?"Small":k<1?"Medium":"Large",null,delegate{y+=(scale-k)*H;x+=(scale-k)*W/2;scale=k;});}
  menu.Items.Add(size);menu.Items.Add("Exit Miso",null,delegate{Close();});
  StartPosition=FormStartPosition.Manual;Bounds=new Rectangle((int)x,(int)y,(int)(W*scale),(int)(H*scale));
  MouseDown+=(o,e)=>{if(e.Button==MouseButtons.Right){menu.Show(Cursor.Position);return;} held=true;moved=false;Capture=true;anchor=new Point((int)x,(int)y);mouse=Cursor.Position;};
  MouseUp+=(o,e)=>{if(held){held=false;Capture=false;until=0;if(!moved)Play(2,1.55);}};
  MouseCaptureChanged+=delegate{if(!Capture && MouseButtons!=MouseButtons.Left && moved)held=false;};
  timer.Interval=33;timer.Tick+=delegate{TickPet();};Shown+=delegate{timer.Start();};
  FormClosed+=delegate{timer.Dispose();menu.Dispose();};
 }
 void Play(int a,double sec){if(mode==3)mode=2;action=a;actionEnd=clock.Elapsed.TotalSeconds+sec;}
 void TickPet(){
  double now=clock.Elapsed.TotalSeconds,dt=Math.Min(.08,now-prev);prev=now;
  int state=mode==3?3:0;
  var pt=Cursor.Position;
  if(held){
   if(Math.Abs(pt.X-mouse.X)+Math.Abs(pt.Y-mouse.Y)>4)moved=true;
   if(moved){x=anchor.X+pt.X-mouse.X;y=anchor.Y+pt.Y-mouse.Y;area=Screen.FromPoint(pt).WorkingArea;}
   state=5;
  }else if(menu.Visible){}else if(now<actionEnd)state=action;
  else if(mode<2){
   if(mode==1){goal=pt.X-W*scale/2;area=Screen.FromPoint(pt).WorkingArea;y+=Math.Max(-240*dt,Math.Min(240*dt,pt.Y-y-90*scale));}
   else if(now>until){goal=area.Left+rand.Next(Math.Max(1,area.Width-(int)(W*scale)));until=now+Math.Abs(x-goal)/88+2+rand.Next(5);}
   double diff=goal-x;
   if(Math.Abs(diff)>(mode==1?36:3)){state=1;face=Math.Sign(diff);x+=face*Math.Min(Math.Abs(diff),dt*(mode==1?305:88));}
  }
  int w=(int)(W*scale),h=(int)(H*scale);
  x=Math.Max(area.Left,Math.Min(area.Right-w,x));y=Math.Max(area.Top,Math.Min(area.Bottom-h+14*scale,y));
  phase+=dt*(state==1?10:state==2?9:state==3?2:3.5);
  using(var bmp=new Bitmap(w,h,PixelFormat.Format32bppPArgb)){
   using(var ctx=Graphics.FromImage(bmp)){
    if(face<0)ctx.TranslateTransform(w,0);ctx.ScaleTransform(scale*face,scale);
    PaintPet(ctx,state,phase,now%3.85<.13);
   }
   var dc=CreateCompatibleDC(IntPtr.Zero);var hb=bmp.GetHbitmap(Color.FromArgb(0));var old=SelectObject(dc,hb);
   var pos=new Point((int)x,(int)y);var origin=Point.Empty;var sz=bmp.Size;var blend=new Blend{alpha=255,format=1};
   bool rendered=UpdateLayeredWindow(Handle,IntPtr.Zero,ref pos,ref sz,dc,ref origin,0,ref blend,2);
   SelectObject(dc,old);DeleteObject(hb);DeleteDC(dc);
   if(!rendered){timer.Stop();Close();}
  }
 }
 [STAThread] static void Main(string[] args){
  if(args.Length>0 && args[0]=="--icon"){
   using(var bmp=new Bitmap(256,256))using(var ctx=Graphics.FromImage(bmp))using(var data=new System.IO.MemoryStream()){
    ctx.TranslateTransform(-10,14);ctx.ScaleTransform(1.12f,1.12f);PaintPet(ctx,0,0,false);
    bmp.Save(data,ImageFormat.Png);
    using(var file=new System.IO.BinaryWriter(System.IO.File.Create("miso.ico"))){
     file.Write(new byte[]{0,0,1,0,1,0,0,0,0,0,1,0,32,0});
     file.Write((int)data.Length);file.Write(22);file.Write(data.ToArray());
    }
   }return;
  }
  if(args.Length>0 && args[0]=="--sprites"){
   using(var bmp=new Bitmap(W*8,H*18))using(var ctx=Graphics.FromImage(bmp)){
    for(int j=0;j<6;j++)for(int i=0;i<24;i++){
     ctx.ResetTransform();ctx.TranslateTransform(W*(i%8),H*(3*j+i/8));PaintPet(ctx,j,i*Math.PI/12,i==21&&j==0);
    }
    bmp.Save("miso.png",ImageFormat.Png);
   }return;
  }
  bool first;
  using(var gate=new Mutex(true,"Local\\AfterglowMiso1",out first)){
   if(!first)return;
   SetProcessDPIAware();Application.EnableVisualStyles();Application.Run(new Miso());
  }
 }
}
