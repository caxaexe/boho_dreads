import React from 'react';
import { Hero } from './sections/Hero';
import { WhyUs } from './sections/WhyUs';
import { Gallery } from './sections/Gallery';
import { ServicesShopPreview } from './sections/ServicesShopPreview';
import { TipsNews } from './sections/TipsNews';

export const HomePage = ({
  onOpenPriceList,
  onOpenDreadTypes,
  onOpenNews,
  onOpenShop,
  isAdmin,
  onLogout,
}) => {
  return (
    <>
      <Hero
        onOpenPriceList={onOpenPriceList}
        isAdmin={isAdmin}
        onLogout={onLogout}
      />
      <WhyUs />
      <Gallery />
      <ServicesShopPreview
        onOpenPriceList={onOpenPriceList}
        onOpenDreadTypes={onOpenDreadTypes}
        onOpenShop={onOpenShop}
      />
      <TipsNews
        onOpenDreadTypes={onOpenDreadTypes}
        onOpenNews={onOpenNews}
      />
    </>
  );
};