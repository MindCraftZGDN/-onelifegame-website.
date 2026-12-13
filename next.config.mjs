/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // В репозитории нет бинарных фото: изображения-заглушки сделаны SVG.
    // Разрешаем next/image отрисовывать локальные SVG из /public.
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
