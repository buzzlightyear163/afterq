import type { SVGProps } from 'react';

/** <use> wrapper for the sprite in Sprite.tsx. */
export default function Icon({ id, ...rest }: { id: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg {...rest}>
      <use href={'#' + id} />
    </svg>
  );
}
