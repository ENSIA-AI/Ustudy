import React from 'react';
import './Hero.css';

export function Hero() {
  return(
    <>
    <div className='hero'>
      <h2 className='hero__header'>
        <span className='hero_header_green'>Smart Study </span><span className='hero_header_white'>Group Finder</span>
      </h2>
      <p className='hero_paragraph'>Swipe to discover study groups near you. Find your perfect learning community!</p>
    </div>
    </>
  );
}