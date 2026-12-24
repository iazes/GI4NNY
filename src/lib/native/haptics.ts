// A short tick when listening starts and stops, so the user feels it without looking (ARCHITECTURE §7).
import { isNative } from './platform';

export function tick(): void {
  if (!isNative()) return;
  void import('@capacitor/haptics')
    .then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light }))
    .catch(() => undefined);
}
