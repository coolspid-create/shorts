/**
 * Script 데이터를 바탕으로 SRT 자막 파일 생성
 */
export function generateSRT(scenes: any[]) {
  let srt = '';
  let currentTime = 0;

  scenes.forEach((scene, index) => {
    // 평균적으로 1줄당 3초 정도로 계산 (실제 오디오 길이 연동 가능 시 보정 필요)
    const duration = 4; // Default 4 seconds per scene
    
    const startTime = formatSRTTime(currentTime);
    const endTime = formatSRTTime(currentTime + duration);

    srt += `${index + 1}\n`;
    srt += `${startTime} --> ${endTime}\n`;
    srt += `${scene.text}\n\n`;

    currentTime += duration;
  });

  return srt;
}

function formatSRTTime(seconds: number) {
  const date = new Date(0);
  date.setSeconds(seconds);
  const ms = Math.floor((seconds % 1) * 1000);
  const timeString = date.toISOString().substr(11, 8);
  return `${timeString},${ms.toString().padStart(3, '0')}`;
}
