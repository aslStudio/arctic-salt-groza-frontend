// Все данные — моки для демо дизайна. Позже заменяются на API.

import natural from '../assets/products/natural.jpg';
import juniper from '../assets/products/juniper.jpg';
import cranberry from '../assets/products/cranberry.jpg';
import chokeberry from '../assets/products/chokeberry.jpg';
import seabuckthorn from '../assets/products/seabuckthorn.jpg';
import fucus from '../assets/products/fucus.jpg';
import step1 from '../assets/steps/01.jpg';
import step2 from '../assets/steps/02.jpg';
import step3 from '../assets/steps/03.jpg';
import step4 from '../assets/steps/04.jpg';

const partnerModules = import.meta.glob<string>('../assets/partners/*.png', {
  eager: true,
  import: 'default',
});

export type CategoryId = 'all' | 'blends' | 'pure' | 'flower' | 'sets';

export interface Category {
  id: CategoryId;
  label: string;
}

export interface ProductVariant {
  weight: string;
  price: number;
}

export interface Product {
  id: string;
  title: string;
  category: Exclude<CategoryId, 'all'>;
  image: string;
  variants: ProductVariant[];
}

export const navLinks = [
  { label: 'Каталог', href: '#catalog' },
  { label: 'Подарки', href: '#catalog' },
  { label: 'Новости', href: '#news' },
  { label: 'О нас', href: '#about' },
];

export const categories: Category[] = [
  { id: 'all', label: 'Все' },
  { id: 'blends', label: 'Купажи' },
  { id: 'pure', label: 'Чистая соль' },
  { id: 'flower', label: 'Соляной цветок' },
  { id: 'sets', label: 'Наборы' },
];

const smallBig: ProductVariant[] = [
  { weight: '70 г', price: 990 },
  { weight: '200 г', price: 1690 },
];

export const products: Product[] = [
  {
    id: 'natural',
    title: 'Натуральная морская соль',
    category: 'pure',
    image: natural,
    variants: [
      { weight: '70 г', price: 990 },
      { weight: '200 г', price: 1490 },
      { weight: '400 г', price: 2390 },
    ],
  },
  { id: 'juniper', title: 'С можжевельником', category: 'blends', image: juniper, variants: smallBig },
  { id: 'cranberry', title: 'С клюквой', category: 'blends', image: cranberry, variants: smallBig },
  { id: 'chokeberry', title: 'С черноплодной рябиной', category: 'blends', image: chokeberry, variants: smallBig },
  { id: 'seabuckthorn', title: 'С облепихой', category: 'blends', image: seabuckthorn, variants: smallBig },
  { id: 'fucus', title: 'С фукусом', category: 'blends', image: fucus, variants: smallBig },
];

export interface StoryLine {
  n: string;
  text: string;
}

export const storyLines: StoryLine[] = [
  { n: '01', text: 'Всё начинается с Белого моря' },
  { n: '02', text: 'Воду забираем в губе Чупа, у Полярного круга' },
  { n: '03', text: 'Вкус зависит от погоды и глубины забора воды' },
  { n: '04', text: 'Поэтому каждая партия немного другая' },
  { n: '05', text: 'Вывариваем медленно, как поморы в XVI веке' },
  { n: '06', text: 'И фасуем вручную — в стеклянную баночку' },
];

export const steps = [
  { n: '01', title: 'Выварка по-поморски', image: step1 },
  { n: '02', title: 'Ягоды и травы Карелии', image: step2 },
  { n: '03', title: 'Ручная фасовка', image: step3 },
  { n: '04', title: 'На вашем столе', image: step4 },
];

export const about = {
  text: 'С 2014 года возрождаем поморский солеваренный промысел. Новое здание солеварни в Чупе, исследования состава — вместе с биологической станцией РАН.',
  stats: [
    { value: 2014, label: 'основание' },
    { value: 67, label: 'микроэлементов' },
    { value: 10, label: 'купажей' },
  ],
};

export const saltKinds = [
  {
    title: 'Соляные купажи',
    text: 'С клюквой, брусникой, морошкой, можжевельником и фукусом — к рыбе, дичи и салатам.',
    cta: 'Смотреть купажи',
  },
  {
    title: 'Чистая морская соль',
    text: 'Универсальная: для готовки, засолки и выпечки. Мягкий вкус без горечи.',
    cta: 'Купить',
  },
  {
    title: 'Соляной цветок',
    text: 'Нежные кристаллы с поверхности воды. Посыпать готовое блюдо прямо перед подачей.',
    cta: 'Купить',
  },
];

export const socials = [
  { name: 'ВКонтакте', handle: 'vk.com/russian_arcticsalt', href: '#' },
  { name: 'Telegram', handle: 't.me/russian_arcticsalt', href: '#' },
  { name: 'Pinterest', handle: 'pin.it/4BIATwU', href: '#' },
];

export const partners: string[] = Object.keys(partnerModules)
  .sort()
  .map((k) => partnerModules[k]);

export const footer = {
  columns: [
    { title: 'Меню', items: ['Каталог', 'Подарочные наборы', 'Новости', 'О нас'] },
    { title: 'Покупателям', items: ['Доставка и оплата', 'Юридическим лицам', 'Возврат товаров'] },
    { title: 'Контакты', items: ['+7 (499) 994-99-83', 'info@arcticsalt.ru', 'Интернет-магазин · с 9 до 17'] },
  ],
  legal: ['Пользовательское соглашение', 'Политика конфиденциальности'],
  copyright: '© 2026 Соль Русского Севера · Сделано в Карелии',
};

export const formatPrice = (value: number) =>
  `${value.toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ₽`;
