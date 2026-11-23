import React from 'react';
import { Hero } from './sections/Hero';
import { Gallery } from './sections/Gallery';
import { WhyUs } from './sections/WhyUs';
import { ServicesShopPreview } from './sections/ServicesShopPreview';
import { TipsNews } from './sections/TipsNews';

export const HomePage = ({
  onSelectGalleryItem,
  onOpenPriceList,
  onOpenDreadTypes,
  onOpenShop,
  onSelectAccessory,
  onSelectArticle,
  onOpenNews,
}) => {
  return (
    <>
      <Hero />
      <Gallery onSelectItem={onSelectGalleryItem} />
      <WhyUs />
      <ServicesShopPreview
        onOpenPriceList={onOpenPriceList}
        onOpenDreadTypes={onOpenDreadTypes}
        onOpenShop={onOpenShop}
        onSelectAccessory={onSelectAccessory}
      />
      <TipsNews
        onSelectArticle={onSelectArticle}
        onOpenNews={onOpenNews}
      />
    </>
  );
};