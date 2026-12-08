import type { ImageSourcePropType } from 'react-native'
import type { BodyShape } from './api'

/** Illustrated body shapes (figure + shape icon); shapes without one fall back to `maleShapeArt` in library.ts. */
export const FEMALE_SHAPE_IMG: Partial<Record<BodyShape, { body: ImageSourcePropType; icon: ImageSourcePropType }>> = {
  Pear: { body: require('../../../assets/body-shapes/pear_body.png'), icon: require('../../../assets/body-shapes/pear_icon.png') },
  Apple: { body: require('../../../assets/body-shapes/apple_body.png'), icon: require('../../../assets/body-shapes/apple_icon.png') },
  Hourglass: { body: require('../../../assets/body-shapes/hourglass_body.png'), icon: require('../../../assets/body-shapes/hourglass_icon.png') },
  InvertedTriangle: { body: require('../../../assets/body-shapes/inverted_triangle_body.png'), icon: require('../../../assets/body-shapes/inverted_triangle_icon.png') },
  Rectangle: { body: require('../../../assets/body-shapes/rectangle_body.png'), icon: require('../../../assets/body-shapes/rectangle_icon.png') },
}

/** Square model art is used for Trapezoid. */
export const MALE_SHAPE_IMG: Partial<Record<BodyShape, { body: ImageSourcePropType; icon: ImageSourcePropType }>> = {
  Trapezoid: { body: require('../../../assets/body-shapes/square_male_body.png'), icon: require('../../../assets/body-shapes/square_male_icon.png') },
  Triangle: { body: require('../../../assets/body-shapes/triangle_male_body.png'), icon: require('../../../assets/body-shapes/triangle_male_icon.png') },
  InvertedTriangle: { body: require('../../../assets/body-shapes/inverted_triangle_male_body.png'), icon: require('../../../assets/body-shapes/inverted_triangle_male_icon.png') },
  Rectangle: { body: require('../../../assets/body-shapes/rectangle_male_body.png'), icon: require('../../../assets/body-shapes/rectangle_male_icon.png') },
  Oval: { body: require('../../../assets/body-shapes/oval_male_body.png'), icon: require('../../../assets/body-shapes/oval_male_icon.png') },
}
