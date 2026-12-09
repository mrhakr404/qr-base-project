import HomeClient from './HomeClient';

export const metadata = {
  title: 'RabtaQR — Give out a number. Not your number.',
  description: 'RabtaQR is a scannable tag for your car, bike, or gate. Anyone who needs you can message in seconds — through a masked line that never reveals your real number.',
};

export default function Home() {
  return <HomeClient />;
}
