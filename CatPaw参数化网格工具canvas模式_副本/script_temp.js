const el = (id) => document.getElementById(id);

// 基础控制元素
const colsR = el("cols"),
  rowsR = el("rows"),
  tileSel = el("tile"),
  fg = el("fg"),
  bg = el("bg"),
  invert = el("invert");

// 动画控制元素
const animationPreset = el("animationPreset");
const startAnimationBtn = el("startAnimationBtn");
const stopAnimationBtn = el("stopAnimationBtn");

const playPauseBtn = el("playPauseBtn"),
  stopBtn = el("stopBtn");
const videoControls = el("videoControls");
const cv = el("cv"),
  ctx = cv.getContext("2d");

// 禁用抗锯齿以获得清晰的像素格
ctx.imageSmoothingEnabled = false;
ctx.webkitImageSmoothingEnabled = false;
ctx.mozImageSmoothingEnabled = false;
ctx.msImageSmoothingEnabled = false;
const video = el("video");


// Riso印刷效果相关元素
const useRiso = el("useRiso");

// 第二层控制
const layer2X = el("layer2X");
const layer2Y = el("layer2Y");
const layer2Scale = el("layer2Scale");
const layer2Opacity = el("layer2Opacity");
const risoLayer2 = el("risoLayer2");
const risoLayer2Gradient = el("risoLayer2Gradient");
const risoLayer2Start = el("risoLayer2Start");
const risoLayer2End = el("risoLayer2End");
const risoLayer2CenterX = el("risoLayer2CenterX");
const risoLayer2CenterY = el("risoLayer2CenterY");

// 第三层控制
const layer3X = el("layer3X");
const layer3Y = el("layer3Y");
const layer3Scale = el("layer3Scale");
const layer3Opacity = el("layer3Opacity");
const risoLayer3 = el("risoLayer3");
const risoLayer3Gradient = el("risoLayer3Gradient");
const risoLayer3Start = el("risoLayer3Start");
const risoLayer3End = el("risoLayer3End");
const risoLayer3CenterX = el("risoLayer3CenterX");
const risoLayer3CenterY = el("risoLayer3CenterY");

// 渐变控制元素
const risoLayer2SolidControls = el("risoLayer2SolidControls");
const risoLayer3SolidControls = el("risoLayer3SolidControls");

// 全局状态
let imgBitmap = null;
let isVideoMode = false;
let isAnimationPlaying = false;
let animationId = null;
let animationStartTime = 0;

// 当前展开的卡片
let currentExpandedCard = null;

// 动画状态
let animationType = null;

/**
 * 计算亮度
 */
function luma(r, g, b) {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * 绘制像素格
 */
function drawTile(kind, x, y, w, h, weight, color) {
  // 确保抗锯齿被禁用
  ctx.imageSmoothingEnabled = false;
  
  const size = Math.min(w, h) * weight;
  const centerX = x + w / 2;
  const centerY = y + h / 2;
  
  ctx.fillStyle = color;
  
  switch (kind) {
    case "circle":
      ctx.beginPath();
      ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "square":
      ctx.fillRect(centerX - size / 2, centerY - size / 2, size, size);
      break;
    case "diamond":
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - size / 2);
      ctx.lineTo(centerX + size / 2, centerY);
      ctx.lineTo(centerX, centerY + size / 2);
      ctx.lineTo(centerX - size / 2, centerY);
      ctx.closePath();
      ctx.fill();
      break;
    case "triangle":
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - size / 2);
      ctx.lineTo(centerX - size / 2, centerY + size / 2);
      ctx.lineTo(centerX + size / 2, centerY + size / 2);
      ctx.closePath();
      ctx.fill();
      break;
    case "hexagon":
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const px = centerX + (size / 2) * Math.cos(angle);
        const py = centerY + (size / 2) * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    case "star":
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5;
        const radius = i % 2 === 0 ? size / 2 : size / 4;
        const px = centerX + radius * Math.cos(angle);
        const py = centerY + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    default:
      ctx.fillRect(centerX - size / 2, centerY - size / 2, size, size);
  }
}

/**
 * 绘制Riso印刷效果
 */
function drawRisoPattern(x, y, w, h, weight, useTile, layer2Color, layer3Color) {
  // 获取各层的控制参数
  const layer2XOffset = parseInt(layer2X.value) || 1;
  const layer2YOffset = parseInt(layer2Y.value) || 1;
  const layer2ScaleValue = (parseInt(layer2Scale.value) || 100) / 100;
  const layer2OpacityValue = (parseInt(layer2Opacity.value) || 100) / 100;
  
  const layer3XOffset = parseInt(layer3X.value) || 2;
  const layer3YOffset = parseInt(layer3Y.value) || 2;
  const layer3ScaleValue = (parseInt(layer3Scale.value) || 100) / 100;
  const layer3OpacityValue = (parseInt(layer3Opacity.value) || 100) / 100;
  
  // 检查是否启用渐变
  const layer2GradientEnabled = document.querySelector('input[name="layer2ColorMode"]:checked').value === 'gradient';
  const layer3GradientEnabled = document.querySelector('input[name="layer3ColorMode"]:checked').value === 'gradient';
  
  // 第一层：基础层
  ctx.save();
  ctx.globalAlpha = layer2OpacityValue;
  
  if (layer2GradientEnabled) {
    // 创建径向渐变
    const gradient = ctx.createRadialGradient(
      x + w * (parseInt(risoLayer2CenterX.value) || 50) / 100,
      y + h * (parseInt(risoLayer2CenterY.value) || 50) / 100,
      0,
      x + w * (parseInt(risoLayer2CenterX.value) || 50) / 100,
      y + h * (parseInt(risoLayer2CenterY.value) || 50) / 100,
      Math.max(w, h) * 0.8
    );
    gradient.addColorStop(0, risoLayer2Start.value);
    gradient.addColorStop(1, risoLayer2End.value);
    drawTile(useTile, x + layer2XOffset, y + layer2YOffset, w * layer2ScaleValue, h * layer2ScaleValue, weight, gradient);
  } else {
    drawTile(useTile, x + layer2XOffset, y + layer2YOffset, w * layer2ScaleValue, h * layer2ScaleValue, weight, layer2Color);
  }
  
  ctx.restore();
  
  // 第二层：偏移层（反向权重，正片叠底效果）
  ctx.save();
  ctx.globalAlpha = layer3OpacityValue;
  ctx.globalCompositeOperation = 'multiply';
  
  const reversedWeight = 1 - weight;
  
  if (layer3GradientEnabled) {
    // 创建径向渐变
    const gradient = ctx.createRadialGradient(
      x + w * (parseInt(risoLayer3CenterX.value) || 50) / 100,
      y + h * (parseInt(risoLayer3CenterY.value) || 50) / 100,
      0,
      x + w * (parseInt(risoLayer3CenterX.value) || 50) / 100,
      y + h * (parseInt(risoLayer3CenterY.value) || 50) / 100,
      Math.max(w, h) * 0.8
    );
    gradient.addColorStop(0, risoLayer3Start.value);
    gradient.addColorStop(1, risoLayer3End.value);
    drawTile(useTile, x + layer3XOffset, y + layer3YOffset, w * layer3ScaleValue, h * layer3ScaleValue, reversedWeight, gradient);
  } else {
    drawTile(useTile, x + layer3XOffset, y + layer3YOffset, w * layer3ScaleValue, h * layer3ScaleValue, reversedWeight, layer3Color);
  }
  
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * 渐变动画效果
 * 网格参数从小变大，持续3秒左右
 */
function gradientAnimation() {
  if (!isAnimationPlaying) return;
  
  // 确保抗锯齿被禁用
  ctx.imageSmoothingEnabled = false;
  
  const currentTime = Date.now();
  const elapsed = currentTime - animationStartTime;
  
  // 动画总时长：4秒
  const totalDuration = 4000;
  
  if (elapsed >= totalDuration) {
    // 动画结束
    stopAnimation();
    return;
  }
  
  // 清空画布
  ctx.clearRect(0, 0, cv.width, cv.height);
  
  if (!imgBitmap) return;
  
  // 获取原始网格参数
  const originalCols = parseInt(colsR.value);
  const originalRows = parseInt(rowsR.value);
  
  // 计算图片宽高比
  const imgAspectRatio = imgBitmap.width / imgBitmap.height;
  
  // 计算最小密度（保持正方形像素）
  const minDensity = Math.min(originalCols, originalRows);
  const maxDensity = minDensity;
  
  // 计算当前密度（从最小到最大）
  const progress = elapsed / totalDuration;
  const easedProgress = easeInOutCubic(progress);
  const currentDensity = minDensity + (maxDensity - minDensity) * easedProgress;
  
  // 根据图片宽高比计算当前网格数
  let currentCols, currentRows;
  if (imgAspectRatio >= 1) {
    // 宽度 >= 高度，以高度为基准
    currentRows = currentDensity;
    currentCols = Math.round(currentDensity * imgAspectRatio);
  } else {
    // 高度 > 宽度，以宽度为基准
    currentCols = currentDensity;
    currentRows = Math.round(currentDensity / imgAspectRatio);
  }
  
  const cellW = cv.width / currentCols;
  const cellH = cv.height / currentRows;
  const useTile = tileSel.value;
  const fgColor = fg.value;
  const bgColor = bg.value;
  const useInvert = invert.checked;
  const useRisoEffect = useRiso.checked;
  const risoLayer2Color = risoLayer2.value;
  const risoLayer3Color = risoLayer3.value;
  
  // 创建临时canvas获取图片数据
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");
  tempCanvas.width = currentCols;
  tempCanvas.height = currentRows;
  tempCtx.drawImage(imgBitmap, 0, 0, currentCols, currentRows);
  const imgData = tempCtx.getImageData(0, 0, currentCols, currentRows);
  
  // 绘制背景
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cv.width, cv.height);
  
  // 绘制像素格
  for (let y = 0; y < currentRows; y++) {
    for (let x = 0; x < currentCols; x++) {
      const cx = x * cellW;
      const cy = y * cellH;
      
      const dataIndex = (y * currentCols + x) * 4;
      const r = imgData.data[dataIndex];
      const g = imgData.data[dataIndex + 1];
      const b = imgData.data[dataIndex + 2];
      const weight = useInvert ? 1 - luma(r, g, b) : luma(r, g, b);
      
      if (useRisoEffect) {
        drawRisoPattern(cx, cy, cellW, cellH, weight, useTile, risoLayer2Color, risoLayer3Color);
      } else {
        drawTile(useTile, cx, cy, cellW, cellH, weight, fgColor);
      }
    }
  }
  
  // 继续动画
  animationId = requestAnimationFrame(gradientAnimation);
}

/**
 * 打字机动画效果
 * 两层像素格分别从上至下和从下至上逐字打印
 */
function typewriterAnimation() {
  if (!isAnimationPlaying) return;
  
  // 确保抗锯齿被禁用
  ctx.imageSmoothingEnabled = false;
  
  const currentTime = Date.now();
  const elapsed = currentTime - animationStartTime;
  
  // 每个像素格的显示间隔（毫秒）
  const pixelDelay = 1.25;
  
  // 清空画布
  ctx.clearRect(0, 0, cv.width, cv.height);
  
  if (!imgBitmap) return;
  
  const cols = parseInt(colsR.value);
  const rows = parseInt(rowsR.value);
  const cellW = cv.width / cols;
  const cellH = cv.height / rows;
  const useTile = tileSel.value;
  const fgColor = fg.value;
  const bgColor = bg.value;
  const useInvert = invert.checked;
  const useRisoEffect = useRiso.checked;
  const risoLayer2Color = risoLayer2.value;
  const risoLayer3Color = risoLayer3.value;
  
  // 创建临时canvas获取图片数据
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  tempCanvas.width = cols;
  tempCanvas.height = rows;
  tempCtx.drawImage(imgBitmap, 0, 0, cols, rows);
  const imgData = tempCtx.getImageData(0, 0, cols, rows);
  
  // 绘制背景
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cv.width, cv.height);
  
  // 计算当前应该显示的像素格数量
  const totalPixels = cols * rows;
  const currentPixelIndex = Math.floor(elapsed / pixelDelay);
  
  if (currentPixelIndex >= totalPixels) {
    // 动画结束
    stopAnimation();
    return;
  }
  
  // 绘制像素格
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const dataIndex = (y * cols + x) * 4;
      const r = imgData.data[dataIndex];
      const g = imgData.data[dataIndex + 1];
      const b = imgData.data[dataIndex + 2];
      const weight = useInvert ? 1 - luma(r, g, b) : luma(r, g, b);
      
      // 第一层：从左到右，每列从上到下打印
      const leftToRightPixelIndex = y * cols + x;
      const shouldDrawLayer2 = leftToRightPixelIndex <= currentPixelIndex;
      
      // 第二层：从右到左，每列从下到上打印
      const rightToLeftPixelIndex = (rows - 1 - y) * cols + (cols - 1 - x);
      const shouldDrawLayer3 = rightToLeftPixelIndex <= currentPixelIndex;
      
      if (shouldDrawLayer2 || shouldDrawLayer3) {
        // 先绘制第二层：从右到左，每列从下到上打印（默认偏移：右5px，下10px）
        if (shouldDrawLayer3) {
          const cx = x * cellW + 5;
          const cy = y * cellH + 10;
          drawTile(useTile, cx, cy, cellW, cellH, weight, fgColor);
        }
        
        // 再绘制第一层：从左到右，每列从上到下打印（默认偏移：左5px，上10px）
        if (shouldDrawLayer2) {
          const cx = x * cellW - 5;
          const cy = y * cellH - 10;
          drawTile(useTile, cx, cy, cellW, cellH, weight, fgColor);
        }
      }
    }
  }
  
  // 继续动画
  animationId = requestAnimationFrame(typewriterAnimation);
}

/**
 * 缓动函数：三次贝塞尔缓动
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * 开始动画
 */
function startAnimation() {
  if (isAnimationPlaying) return;
  
  isAnimationPlaying = true;
  animationStartTime = Date.now();
  animationType = animationPreset.value;
  
  if (animationType === 'gradient') {
    gradientAnimation();
  } else if (animationType === 'typewriter') {
    typewriterAnimation();
  }
}

/**
 * 停止动画
 */
function stopAnimation() {
  isAnimationPlaying = false;
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  // 重新渲染静态图像
  render();
}

/**
 * 主渲染函数
 */
async function render() {
  // 确保抗锯齿被禁用
  ctx.imageSmoothingEnabled = false;
  
  if (isVideoMode) {
    renderVideoFrame();
    return;
  }
  
  if (!imgBitmap) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#999";
    ctx.fillText("请先上传图片或视频", 20, 30);
    return;
  }

  // 创建临时canvas获取图片数据
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = imgBitmap.width;
  tempCanvas.height = imgBitmap.height;
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.drawImage(imgBitmap, 0, 0);
  
  // 获取网格参数
  const cols = parseInt(colsR.value);
  const rows = parseInt(rowsR.value);
  const cellW = cv.width / cols;
  const cellH = cv.height / rows;
  const useTile = tileSel.value;
  const fgColor = fg.value;
  const bgColor = bg.value;
  const useInvert = invert.checked;
  
  // 将图片缩放到网格大小并获取像素数据
  const tempCanvas2 = document.createElement("canvas");
  tempCanvas2.width = cols;
  tempCanvas2.height = rows;
  const tempCtx2 = tempCanvas2.getContext("2d");
  tempCtx2.drawImage(imgBitmap, 0, 0, cols, rows);
  const imgData = tempCtx2.getImageData(0, 0, cols, rows);
  
  // 绘制背景
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cv.width, cv.height);
  
  // 绘制像素格
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = x * cellW;
      const cy = y * cellH;
      
      const pixelIndex = (y * cols + x) * 4;
      const r = imgData.data[pixelIndex];
      const g = imgData.data[pixelIndex + 1];
      const b = imgData.data[pixelIndex + 2];
      const weight = useInvert ? 1 - luma(r, g, b) : luma(r, g, b);
      
      if (useRisoEffect) {
        drawRisoPattern(cx, cy, cellW, cellH, weight, useTile, risoLayer2Color, risoLayer3Color);
      } else {
        drawTile(useTile, cx, cy, cellW, cellH, weight, fgColor);
      }
    }
  }
}

/**
 * 渲染视频帧
 */
function renderVideoFrame() {
  if (!isVideoMode || !video.videoWidth) return;
  
  // 创建临时canvas获取视频帧数据
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = video.videoWidth;
  tempCanvas.height = video.videoHeight;
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.drawImage(video, 0, 0);
  
  // 获取网格参数
  const cols = parseInt(colsR.value);
  const rows = parseInt(rowsR.value);
  const cellW = cv.width / cols;
  const cellH = cv.height / rows;
  const useTile = tileSel.value;
  const fgColor = fg.value;
  const bgColor = bg.value;
  const useInvert = invert.checked;
  
  // 将视频帧缩放到网格大小并获取像素数据
  const tempCanvas2 = document.createElement("canvas");
  tempCanvas2.width = cols;
  tempCanvas2.height = rows;
  const tempCtx2 = tempCanvas2.getContext("2d");
  tempCtx2.drawImage(video, 0, 0, cols, rows);
  const imgData = tempCtx2.getImageData(0, 0, cols, rows);
  
  // 绘制背景
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cv.width, cv.height);
  
  // 绘制像素格
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = x * cellW;
      const cy = y * cellH;
      
      const pixelIndex = (y * cols + x) * 4;
      const r = imgData.data[pixelIndex];
      const g = imgData.data[pixelIndex + 1];
      const b = imgData.data[pixelIndex + 2];
      const weight = useInvert ? 1 - luma(r, g, b) : luma(r, g, b);
      
      if (useRisoEffect) {
        drawRisoPattern(cx, cy, cellW, cellH, weight, useTile, risoLayer2Color, risoLayer3Color);
      } else {
        drawTile(useTile, cx, cy, cellW, cellH, weight, fgColor);
      }
    }
  }
}

/**
 * 处理图片上传
 */
async function handleImageUpload(file) {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const img = new Image();
    img.onload = async () => {
      imgBitmap = img;
      isVideoMode = false;
      video.style.display = 'none';
      cv.style.display = 'block';
      await render();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/**
 * 处理视频上传
 */
async function handleVideoUpload(file) {
  const url = URL.createObjectURL(file);
  video.src = url;
  video.onloadedmetadata = () => {
    isVideoMode = true;
    video.style.display = 'block';
    cv.style.display = 'none';
    videoControls.style.display = 'block';
    renderVideoFrame();
  };
}

// 文件上传事件
file.onchange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.type.startsWith('image/')) {
      handleImageUpload(file);
    } else if (file.type.startsWith('video/')) {
      handleVideoUpload(file);
    }
  }
};

// 视频文件上传事件
videoFile.onchange = (e) => {
  const file = e.target.files[0];
  if (file && file.type.startsWith('video/')) {
    handleVideoUpload(file);
  }
};

// 视频控制事件
playPauseBtn.onclick = () => {
  if (video.paused) {
    video.play();
    playPauseBtn.textContent = '暂停';
  } else {
    video.pause();
    playPauseBtn.textContent = '播放';
  }
};

stopBtn.onclick = () => {
  video.pause();
  video.currentTime = 0;
  playPauseBtn.textContent = '播放';
};

// 视频时间更新事件
video.ontimeupdate = () => {
  if (isVideoMode) {
    renderVideoFrame();
  }
};

// 控制参数变化事件
colsR.oninput = render;
rowsR.oninput = render;
tileSel.onchange = render;
fg.onchange = render;
bg.onchange = render;
invert.onchange = render;

// Riso效果控制
useRiso.onchange = render;

// 第二层控制
layer2X.oninput = render;
layer2Y.oninput = render;
layer2Scale.oninput = render;
layer2Opacity.oninput = render;
risoLayer2.onchange = render;

// 第三层控制
layer3X.oninput = render;
layer3Y.oninput = render;
layer3Scale.oninput = render;
layer3Opacity.oninput = render;
risoLayer3.onchange = render;

// 渐变控制
risoLayer2Start.onchange = render;
risoLayer2End.onchange = render;
risoLayer2CenterX.oninput = render;
risoLayer2CenterY.oninput = render;

risoLayer3Start.onchange = render;
risoLayer3End.onchange = render;
risoLayer3CenterX.oninput = render;
risoLayer3CenterY.oninput = render;

// 颜色模式切换事件
document.querySelectorAll('input[name="layer2ColorMode"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const solidControls = risoLayer2SolidControls;
    const gradientControls = document.querySelector('#risoControls2 .gradient-controls');
    
    if (radio.value === 'solid') {
      solidControls.style.display = 'block';
      gradientControls.style.display = 'none';
    } else {
      solidControls.style.display = 'none';
      gradientControls.style.display = 'block';
    }
    
    render();
  });
});

document.querySelectorAll('input[name="layer3ColorMode"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const solidControls = risoLayer3SolidControls;
    const gradientControls = document.querySelector('#risoControls3 .gradient-controls');
    
    if (radio.value === 'solid') {
      solidControls.style.display = 'block';
      gradientControls.style.display = 'none';
    } else {
      solidControls.style.display = 'none';
      gradientControls.style.display = 'block';
    }
    
    render();
  });
});

// 动画控制
animationPreset.onchange = () => {
  if (isAnimationPlaying) {
    stopAnimation();
  }
};

startAnimationBtn.onclick = () => {
  if (isAnimationPlaying) {
    stopAnimation();
  } else {
    startAnimation();
  }
};

// 停止动画按钮
stopAnimationBtn.onclick = () => {
  stopAnimation();
};

// 折叠卡片功能
function initCollapsibleCards() {
  const collapsibleCards = document.querySelectorAll('.collapsible');
  
  collapsibleCards.forEach(card => {
    const header = card.querySelector('.collapsible-header');
    
    if (header) {
      header.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        // 如果当前卡片已展开，则收起
        if (card.classList.contains('expanded')) {
          card.classList.remove('expanded');
          currentExpandedCard = null;
        } else {
          // 收起其他已展开的卡片
          if (currentExpandedCard && currentExpandedCard !== card) {
            currentExpandedCard.classList.remove('expanded');
          }
          
          // 展开当前卡片
          card.classList.add('expanded');
          currentExpandedCard = card;
        }
      });
    }
  });
}

// 初始化折叠卡片
document.addEventListener('DOMContentLoaded', () => {
  initCollapsibleCards();
});

// 页面加载完成后初始化
window.addEventListener('load', () => {
  initCollapsibleCards();
  console.log('折叠卡片功能已初始化');
});

// 页面卸载时清理
window.addEventListener('beforeunload', () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
});

