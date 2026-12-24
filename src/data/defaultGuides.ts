import avatarImage from '../assets/images/thay_nam_avatar.jpg';
import faceVisionImage from '../assets/images/mystic_face_reading_1796810153769.jpg';
import fortuneImage from '../assets/images/mystic_fortune_stars_1796810155313.jpg';
import goodDaysImage from '../assets/images/mystic_good_days_1796810154262.jpg';
import palmVisionImage from '../assets/images/mystic_palm_reading_1796810158405.jpg';

export const APP_AVATAR_IMAGE = avatarImage;

export const MYSTIC_ART = {
  avatar: APP_AVATAR_IMAGE,
  goodDays: goodDaysImage,
  fortune: fortuneImage,
  faceVision: faceVisionImage,
  palmVision: palmVisionImage,
} as const;
