import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { PageHeader } from '@/components/common/PageHeader';
import { Card } from '@/components/ui/card';
import { Play, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export const ItamHubPage = () => {
  const navigate = useNavigate();
  const [showVideo, setShowVideo] = useState(false);

  const video = {
    id: 1,
    title: 'Cursor жестко нагибает бекендера',
    views: '1.2M',
    duration: '12:34',
    thumbnail: '/itamhub/thumbnail.jpg', // Положите файл по пути public/itamhub/thumbnail.jpg (формат: jpg, png или webp)
    image: '/itamhub/video-image.jpg', // Положите файл по пути public/itamhub/video-image.jpg (формат: jpg, png или webp)
  };

  if (showVideo) {
    return (
      <Layout>
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
          <Button
            variant="ghost"
            className="absolute top-4 left-4 text-white hover:bg-white/10"
            onClick={() => setShowVideo(false)}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Назад
          </Button>
          
          <div className="max-w-4xl w-full">
            <img
              src={video.image}
              alt={video.title}
              className="w-full rounded-lg shadow-2xl"
              onError={(e) => {
                // Fallback если изображение не найдено
                e.currentTarget.src = 'https://via.placeholder.com/1920x1080/1a1a1a/fbbf24?text=Cursor+%D0%B6%D0%B5%D1%81%D1%82%D0%BA%D0%BE+%D0%BD%D0%B0%D0%B3%D0%B8%D0%B1%D0%B0%D0%B5%D1%82+%D0%B1%D0%B5%D0%BA%D0%B5%D0%BD%D0%B4%D0%B5%D1%80%D0%B0';
              }}
            />
            <h1 className="text-white text-3xl font-bold mt-6">{video.title}</h1>
            <p className="text-gray-400 mt-2">{video.views} просмотров</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen" style={{ backgroundColor: '#1a1a1a' }}>
        {/* Header в стиле PH */}
        <div className="bg-black border-b border-white/10">
          <div className="container mx-auto px-4 py-4">
            <h1 className="text-4xl font-bold">
              <span style={{ color: '#fbbf24' }}>Itam</span>
              <span className="bg-black text-white px-3 py-1 rounded-lg" style={{ backgroundColor: '#fbbf24', color: '#000' }}>
                Hub
              </span>
            </h1>
          </div>
        </div>

        <PageHeader
          title="Видео"
          subtitle="Эксклюзивный контент"
          showBack
        />

        <div className="px-4 md:px-6 pb-8 max-w-7xl mx-auto">
          {/* Video Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              className="cursor-pointer"
              onClick={() => setShowVideo(true)}
            >
              <Card className="overflow-hidden bg-zinc-900 border-zinc-800 hover:border-yellow-500/50 transition-colors">
                <div className="relative aspect-video bg-zinc-800">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback если превью не найдено
                      e.currentTarget.src = 'https://via.placeholder.com/640x360/1a1a1a/fbbf24?text=Cursor+vs+Backend';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <div className="w-16 h-16 rounded-full bg-yellow-500/90 flex items-center justify-center">
                      <Play className="w-8 h-8 text-black ml-1" fill="currentColor" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs text-white">
                    {video.duration}
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                    {video.title}
                  </h3>
                  <p className="text-gray-400 text-xs">{video.views} просмотров</p>
                </div>
              </Card>
            </motion.div>

            {/* Placeholder cards */}
            {[...Array(7)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="overflow-hidden bg-zinc-900 border-zinc-800 opacity-50">
                  <div className="relative aspect-video bg-zinc-800 flex items-center justify-center">
                    <span className="text-zinc-600 text-sm">Скоро</span>
                  </div>
                  <div className="p-3">
                    <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                      Скоро новое видео...
                    </h3>
                    <p className="text-gray-400 text-xs">Coming soon</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

