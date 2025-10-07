"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/autoplay";
import { Autoplay } from "swiper/modules";
import { useRef } from "react";

export default function SwiperSlider() {
  const swiperRef = useRef<any>(null);

  const cards = [
    { shape: "circle", img: "/images/slide1.jpg", url: "https://linkedin.com/in/example1" },
    { shape: "circle", img: "/images/slide2.jpg", url: "https://linkedin.com/in/example2" },
    { shape: "square", img: "/images/slide3.jpg", url: "https://linkedin.com/in/example3" },
    { shape: "square", img: "/images/slide4.jpg", url: "https://linkedin.com/in/example4" },
    { shape: "square", img: "/images/slide5.jpg", url: "https://linkedin.com/in/example5" },
    { shape: "rectangle", img: "/images/slide6.jpg", url: "https://linkedin.com/in/example6" },
    { shape: "rectangle", img: "/images/slide7.jpg", url: "https://linkedin.com/in/example7" },
  ];

  const getShapeClasses = (shape: string) => {
    switch (shape) {
      case "circle":
        return "rounded-full w-44 h-44";
      case "square":
        return "rounded-2xl w-40 h-40";
      case "rectangle":
        return "rounded-xl w-52 h-32";
      default:
        return "rounded-lg";
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-10">
      <Swiper
        modules={[Autoplay]}
        spaceBetween={30}
        slidesPerView={3}
        loop={true}
        speed={4000}
        autoplay={{ delay: 0, disableOnInteraction: false }}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        className="cursor-pointer"
      >
        {cards.map((card, idx) => (
          <SwiperSlide key={idx} className="flex justify-center items-center">
            <div
              className={`relative ${getShapeClasses(card.shape)} perspective`}
              onMouseEnter={() => swiperRef.current?.autoplay.stop()}
              onMouseLeave={() => swiperRef.current?.autoplay.start()}
            >
              {/* Front */}
              <div className="absolute w-full h-full backface-hidden overflow-hidden rounded-full md:rounded-2xl">
                <img
                  src={card.img}
                  alt={`Card ${idx + 1}`}
                  className="w-full h-full object-cover rounded-full md:rounded-2xl"
                />
              </div>
              {/* Back */}
              <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-white text-black flex items-center justify-center font-bold text-center rounded-full md:rounded-2xl">
                <a href={card.url} target="_blank" rel="noopener noreferrer">
                  View Linktree
                </a>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <style jsx>{`
        .perspective {
          perspective: 1000px;
        }
        .backface-hidden {
          backface-visibility: hidden;
          transform-style: preserve-3d;
          transition: transform 0.6s;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .perspective:hover .backface-hidden:first-child {
          transform: rotateY(180deg);
        }
        .perspective:hover .backface-hidden:last-child {
          transform: rotateY(0deg);
        }
      `}</style>
    </div>
  );
}
