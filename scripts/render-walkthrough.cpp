// Optional Windows-only generator. Requires MinGW-w64 and Windows Media Foundation.
// Build with: g++ -municode -O2 render-walkthrough.cpp -o render-walkthrough.exe -lmfreadwrite -lmfplat -lmfuuid -lole32 -lgdi32 -luuid
// Run: render-walkthrough.exe output.mp4 rover|power|station
#define _WIN32_WINNT 0x0602
#include <windows.h>
#include <mfapi.h>
#include <mfidl.h>
#include <mfreadwrite.h>
#include <cstdio>
#include <algorithm>
#include <cstdint>
#include <cwchar>
#include <vector>

static const int W=640,H=360,FPS=15,SECONDS=24;
struct Scene { const wchar_t* name; const wchar_t* labels[4]; const wchar_t* notes[4]; };
static const Scene scenes[]={
  {L"4WD rover", {L"Power rail",L"ESP32 control",L"Encoder feedback",L"Motor drive"},
   {L"Separate the logic regulator from the motor supply.",L"Sample wheel counts every 50 ms.",L"Check direction with the wheel off the bench.",L"Enable one restrained motor and tune the loop."}},
  {L"Motor carrier", {L"Protected input",L"Buck regulator",L"Shunt sense",L"Motor outputs"},
   {L"Verify polarity before applying power.",L"Bring up the logic rail with a current limit.",L"Route sense traces to the shunt terminals.",L"Apply load in steps and monitor the rail."}},
  {L"Sensor station", {L"Sensor supply",L"SHT31 bus",L"ESP32 state",L"Relay output"},
   {L"Check the 3.3 V rail and pull-up voltage.",L"Read temperature and verify the CRC.",L"Apply hysteresis to the cooling request.",L"Turn the output off when the sensor fails."}}
};
template<class T> void release(T*& p){if(p){p->Release();p=nullptr;}}
static BYTE clip(int v){return (BYTE)std::max(0,std::min(255,v));}
static void label(HDC dc,int x,int y,const wchar_t* s,COLORREF color,HFONT font){
  SelectObject(dc,font);SetTextColor(dc,color);TextOutW(dc,x,y,s,(int)wcslen(s));
}
static HRESULT encode(const wchar_t* path,const Scene& scene){
  IMFSinkWriter* writer=nullptr; IMFMediaType *out=nullptr,*in=nullptr;
  IMFMediaBuffer* buffer=nullptr; IMFSample* sample=nullptr;
  HDC dc=CreateCompatibleDC(nullptr); BITMAPINFO bi={};
  bi.bmiHeader.biSize=sizeof(BITMAPINFOHEADER);bi.bmiHeader.biWidth=W;bi.bmiHeader.biHeight=-H;
  bi.bmiHeader.biPlanes=1;bi.bmiHeader.biBitCount=32;bi.bmiHeader.biCompression=BI_RGB;
  void* pixels=nullptr; HBITMAP bmp=CreateDIBSection(dc,&bi,DIB_RGB_COLORS,&pixels,nullptr,0);
  HGDIOBJ old=SelectObject(dc,bmp);
  HFONT title=CreateFontW(26,0,0,0,FW_BOLD,0,0,0,DEFAULT_CHARSET,0,0,ANTIALIASED_QUALITY,0,L"Segoe UI");
  HFONT body=CreateFontW(16,0,0,0,FW_NORMAL,0,0,0,DEFAULT_CHARSET,0,0,ANTIALIASED_QUALITY,0,L"Segoe UI");
  DWORD stream=0; HRESULT hr=S_OK;
  auto check=[&](HRESULT x){if(FAILED(x)){hr=x;return false;}return true;};
  if(!check(MFCreateSinkWriterFromURL(path,nullptr,nullptr,&writer))) goto done;
  if(!check(MFCreateMediaType(&out))) goto done;
  if(!check(out->SetGUID(MF_MT_MAJOR_TYPE,MFMediaType_Video)) ||
     !check(out->SetGUID(MF_MT_SUBTYPE,MFVideoFormat_H264)) ||
     !check(out->SetUINT32(MF_MT_AVG_BITRATE,700000)) ||
     !check(out->SetUINT32(MF_MT_INTERLACE_MODE,MFVideoInterlace_Progressive)) ||
     !check(out->SetUINT64(MF_MT_FRAME_SIZE,((UINT64)W<<32)|H)) ||
     !check(out->SetUINT64(MF_MT_FRAME_RATE,((UINT64)FPS<<32)|1)) ||
     !check(out->SetUINT64(MF_MT_PIXEL_ASPECT_RATIO,((UINT64)1<<32)|1)) ||
     !check(writer->AddStream(out,&stream))) goto done;
  if(!check(MFCreateMediaType(&in))) goto done;
  if(!check(in->SetGUID(MF_MT_MAJOR_TYPE,MFMediaType_Video)) ||
     !check(in->SetGUID(MF_MT_SUBTYPE,MFVideoFormat_NV12)) ||
     !check(in->SetUINT32(MF_MT_INTERLACE_MODE,MFVideoInterlace_Progressive)) ||
     !check(in->SetUINT64(MF_MT_FRAME_SIZE,((UINT64)W<<32)|H)) ||
     !check(in->SetUINT64(MF_MT_FRAME_RATE,((UINT64)FPS<<32)|1)) ||
     !check(in->SetUINT64(MF_MT_PIXEL_ASPECT_RATIO,((UINT64)1<<32)|1)) ||
     !check(writer->SetInputMediaType(stream,in,nullptr)) || !check(writer->BeginWriting())) goto done;
  SetBkMode(dc,TRANSPARENT);
  for(int frame=0;frame<FPS*SECONDS;frame++){
    int chapter=std::min(3,frame/(FPS*6));
    HBRUSH bg=CreateSolidBrush(RGB(22,29,33));RECT full={0,0,W,H};FillRect(dc,&full,bg);DeleteObject(bg);
    HPEN grid=CreatePen(PS_SOLID,1,RGB(34,46,49));SelectObject(dc,grid);
    for(int x=0;x<W;x+=24){MoveToEx(dc,x,0,nullptr);LineTo(dc,x,H);}
    for(int y=0;y<H;y+=24){MoveToEx(dc,0,y,nullptr);LineTo(dc,W,y);}
    SelectObject(dc,GetStockObject(BLACK_PEN));DeleteObject(grid);
    label(dc,24,16,L"plebsns // LAB  /  illustrated walkthrough",RGB(148,205,172),body);
    label(dc,24,48,scene.name,RGB(242,239,233),title);
    for(int i=0;i<4;i++){
      int x=24+i*151; RECT box={x,119,x+137,191};
      HBRUSH fill=CreateSolidBrush(i==chapter?RGB(46,102,76):RGB(38,51,55));FillRect(dc,&box,fill);DeleteObject(fill);
      label(dc,x+8,137,scene.labels[i],RGB(242,239,233),body);
    }
    label(dc,24,225,scene.notes[chapter],RGB(200,215,203),body);
    RECT track={24,306,W-24,312};HBRUSH trackBrush=CreateSolidBrush(RGB(53,66,69));FillRect(dc,&track,trackBrush);DeleteObject(trackBrush);
    RECT progress={24,306,24+(W-48)*(frame+1)/(FPS*SECONDS),312};
    HBRUSH green=CreateSolidBrush(RGB(111,192,145));FillRect(dc,&progress,green);DeleteObject(green);
    wchar_t time[64];swprintf(time,64,L"Chapter %d / 4    %02d:%02d",chapter+1,0,frame/FPS);
    label(dc,24,324,time,RGB(161,170,181),body);
    GdiFlush();
    if(!check(MFCreateMemoryBuffer(W*H*3/2,&buffer))) goto done;
    BYTE* dst=nullptr;DWORD cap=0,len=0;
    if(!check(buffer->Lock(&dst,&cap,&len))) goto done;
    auto* src=(const uint32_t*)pixels;BYTE* yplane=dst;BYTE* uv=dst+W*H;
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){
      uint32_t c=src[y*W+x];int b=c&255,g=(c>>8)&255,r=(c>>16)&255;
      yplane[y*W+x]=clip(((66*r+129*g+25*b+128)>>8)+16);
      if(!(x&1)&&!(y&1)){
        uv[(y/2)*W+x]=clip(((-38*r-74*g+112*b+128)>>8)+128);
        uv[(y/2)*W+x+1]=clip(((112*r-94*g-18*b+128)>>8)+128);
      }
    }
    buffer->Unlock();
    if(!check(buffer->SetCurrentLength(W*H*3/2)) || !check(MFCreateSample(&sample)) ||
       !check(sample->AddBuffer(buffer)) ||
       !check(sample->SetSampleTime((LONGLONG)frame*10000000/FPS)) ||
       !check(sample->SetSampleDuration(10000000/FPS)) ||
       !check(writer->WriteSample(stream,sample))) goto done;
    release(sample);release(buffer);
  }
  check(writer->Finalize());
done:
  release(sample);release(buffer);release(in);release(out);release(writer);
  SelectObject(dc,old);DeleteObject(bmp);DeleteObject(title);DeleteObject(body);DeleteDC(dc);
  return hr;
}
int wmain(int argc,wchar_t** argv){
  if(argc!=3)return 2;
  int index=wcscmp(argv[2],L"rover")==0?0:wcscmp(argv[2],L"power")==0?1:2;
  HRESULT hr=CoInitializeEx(nullptr,COINIT_MULTITHREADED);if(FAILED(hr))return 3;
  hr=MFStartup(MF_VERSION);if(SUCCEEDED(hr)){hr=encode(argv[1],scenes[index]);MFShutdown();}
  CoUninitialize();if(FAILED(hr)){printf("Media Foundation error: 0x%08lx\n",(unsigned long)hr);return 1;}return 0;
}
