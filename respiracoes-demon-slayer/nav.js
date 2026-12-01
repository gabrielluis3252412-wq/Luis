// Chromium com WebGL2 no Mesa llvmpipe (Vulkan lavapipe): ~3x mais rapido que o SwiftShader padrao, mesma imagem.
// Precisa de: apt-get install mesa-vulkan-drivers libegl-mesa0 (sem esses pacotes cai no SwiftShader, mais lento).
const fs=require('fs');const ICD='/usr/share/vulkan/icd.d/lvp_icd.json',VK=fs.existsSync(ICD);
module.exports={args:['--allow-file-access-from-files','--run-all-compositor-stages-before-draw',...(VK?['--use-angle=vulkan','--use-vulkan=native','--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE','--ignore-gpu-blocklist']:[])],
 env:{...process.env,...(VK?{VK_ICD_FILENAMES:ICD}:{})}};
