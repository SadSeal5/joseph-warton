"""Yumuşak kumaş sesi (oyunun cloth_drop1 kaydı, tizi ve gürlüğü kısık). Yırtılma kaydı (effects/cloth_rip.ogg) kullanıcı kararıyla kullanılmaz; 'kumas' ve son filmlerdeki 'hisirti' buradan gelir. ffmpeg ister."""
import base64, os, subprocess
def bez(R, guc=.8, tavan=2200):
    p = os.path.join(R, 'sound', 'items/handling/cloth/cloth_drop1.ogg')
    return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'highpass=f=90,lowpass=f={tavan},volume={guc}', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '4', '-serial_offset', '1', '-fflags', '+bitexact', '-f', 'ogg', '-'], check=True, capture_output=True).stdout).decode()
