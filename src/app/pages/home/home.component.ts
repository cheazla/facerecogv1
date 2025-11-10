import { Component, AfterViewInit, ViewChild, ElementRef,  Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import { ApiService } from '../../services/api.service';
import { API_BASE_URL } from '../../constant';



@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {

  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  showCamera = false;


  capturedImage: string | null = null;

  selectedFile!: File;
  previewImageUrl: string = '';
  recognitionResult: any;
  imageUrl: string = '';
  isLoading: boolean = false;
  showResultCard: boolean = false;
  showScanResult: boolean = false;
  showRectangle: boolean = false;
  percentage: string = '';
  matchedImageUrl: string = '';

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private apiService: ApiService,  private cdr: ChangeDetectorRef
) {}

 ngAfterViewInit() {
  
}


toggleCamera() {
  this.showCamera = !this.showCamera;

  if (this.showCamera) {
    this.initCamera();
  } else {
    this.stopCamera();
  }
}

initCamera() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      this.video.nativeElement.srcObject = stream;
    })
    .catch(err => {
      console.error("Error accessing camera: ", err);
    });
}

stopCamera() {
  const stream = this.video?.nativeElement?.srcObject as MediaStream;
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    this.video.nativeElement.srcObject = null;
  }
}



  onImageUpload(event: any): void {
    const file = event.target.files[0];
    if (file) {
      
      this.selectedFile = file;
      this.previewImageUrl = URL.createObjectURL(file);
      // this.onScan();  // Automatically scan after upload (optional)
    }
  }

  clearImage(){
    this.previewImageUrl = '';
    this.imageUrl = '';
    this.recognitionResult = null;
    this.percentage = '';
  }

  onScan() {
    this.isLoading = true;
    this.showResultCard = true;
    this.showScanResult = false;
  
    const handleFile = (file: File) => {
  // 👇 Show raw preview image right away before processing
  this.previewImageUrl = URL.createObjectURL(file);
  this.cdr.detectChanges();

  // Start recognition
  this.performFaceRecognition(file);

  // Landmarking for cosmetic preview (optional)
  this.apiService.landmarkFace(file).subscribe(
    blob => {
      const landmarkedFile = new File([blob], 'landmarked.png', { type: 'image/png' });
      this.previewImageUrl = URL.createObjectURL(landmarkedFile);  // cosmetic update
      this.cdr.detectChanges();
    },
    err => {
      console.warn('Landmark error (cosmetic only):', err);  // not fatal
    }
  );
};

  
    if (this.showCamera) {
      const videoEl = this.video.nativeElement;
      const canvasEl = this.canvas.nativeElement;
      const ctx = canvasEl.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);
        canvasEl.toBlob(blob => {
          if (blob) {

            const capturedFile = new File([blob], 'captured.png', { type: 'image/png' });
            this.toggleCamera();
            this.cdr.detectChanges();

            handleFile(capturedFile);
          } else {
            console.error("Failed to capture from camera.");
            this.isLoading = false;
          }
        }, 'image/png');
      }
    } else if (this.selectedFile) {
      handleFile(this.selectedFile);
    } else {
      console.warn('No image source selected.');
      this.isLoading = false;
    }
  }
  
  
  

  performFaceRecognition(file: File) {
  this.apiService.recognizeFace(file).subscribe(
    res => {
      this.cdr.detectChanges();
      this.isLoading = false;
      this.showScanResult = true;
      this.recognitionResult = res;
      this.imageUrl = `${API_BASE_URL}${res.matched_image_url}`;

      this.cdr.detectChanges();

      this.percentage = res.similarity_score?.toFixed(2);
      this.showRectangle = true;
    },
    err => {
      console.error('Scan error', err);
      this.isLoading = false;
    }
  );
}

  
  

}

