import { IconType } from "react-icons";
import { MdOutlineDesktopMac, MdOutlineHeadphones, MdOutlineLaptopMac, MdOutlinePhoneIphone, MdOutlineStorefront, MdOutlineWatch } from "react-icons/md";

// `label` is the value saved in the database (keep it as it is, existing products use it).
// `name` is what customers read. `image` is a real product photo used on category tiles.
export type CategoryItem = {
  label: string
  name: string
  icon: IconType
  image?: string
  blurb?: string
}

export const Categories: CategoryItem[] = [
  { label: 'All', name: 'All products', icon: MdOutlineStorefront },
  { label: 'Phone', name: 'iPhone', icon: MdOutlinePhoneIphone, image: '/images/iphone-17-pro-max--deep-blue.jpg', blurb: 'iPhone 18 Pro, Air and 17' },
  { label: 'Laptop', name: 'MacBook', icon: MdOutlineLaptopMac, image: '/images/macbook-air-13-inch-m5--midnight.jpg', blurb: 'Air and Pro with M5' },
  { label: 'Desktop', name: 'Mac desktops', icon: MdOutlineDesktopMac, image: '/images/imac-24-inch-m4--blue.JPG', blurb: 'iMac, Mac mini, Mac Studio' },
  { label: 'Watch', name: 'Apple Watch', icon: MdOutlineWatch, image: '/images/apple-watch-series-11--space-gray.jpg', blurb: 'Series 11, Ultra 3, SE 3' },
  // the database value is spelled "Accesories" in existing data, so it stays that way
  { label: 'Accesories', name: 'Accessories', icon: MdOutlineHeadphones, image: '/images/airpods-max--silver.jpg', blurb: 'AirPods, Pencil, MagSafe' },
]

export const categoryName = (label?: string | null) =>
  Categories.find((c) => c.label === label)?.name ?? label ?? ''
