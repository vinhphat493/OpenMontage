import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(4);
// Máy bình thường: Remotion tự tải Chrome. Chỉ đặt biến này khi muốn dùng Chrome có sẵn.
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
