import React from 'react';
import { AboutIntro } from './sections/AboutIntro';
import { DreadTypes } from './sections/DreadTypes';
import { WhyBraid } from './sections/WhyBraid';

export const AboutPage = () => {
  return (
    <>
      <AboutIntro />
      <DreadTypes />
      <WhyBraid />
    </>
  );
};