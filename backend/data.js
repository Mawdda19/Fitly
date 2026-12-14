// Initial product catalog. Keep the first four records aligned with the Landing page.
// Stock counts are fictional demo inventory used to exercise the size-level stock flow.
module.exports = [
  {
    "productId": "look-01",
    "name": "The City Moto Jacket",
    "category": "Streetwear",
    "price": 2490,
    "rating": 4.9,
    "image": "../assets/images/about-1.jpg",
    "imageAlt": "Dark brown leather jacket styled with wide-leg denim",
    "description": "A relaxed leather-look jacket with a confident, downtown feel.",
    "interests": [
      "Streetwear",
      "Casual"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Relaxed",
    "label": "A little favourite",
    "landingTag": "The City Moto Jacket",
    "stockBySize": {
      "S": 9,
      "M": 20,
      "L": 19
    }
  },
  {
    "productId": "look-02",
    "name": "Gold-Button Tailoring",
    "category": "Streetwear",
    "price": 2190,
    "rating": 4.8,
    "image": "../assets/images/about-2.jpg",
    "imageAlt": "Black tailored blazer with gold buttons and jewelry",
    "description": "A sharp black blazer, softened with gold details.",
    "interests": [
      "Streetwear",
      "Formal"
    ],
    "sizes": [
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "New in",
    "landingTag": "Gold-Button Tailoring",
    "stockBySize": {
      "M": 12,
      "L": 11
    }
  },
  {
    "productId": "look-03",
    "name": "Rosewater Pleated Dress",
    "category": "Dresses",
    "price": 1790,
    "rating": 4.7,
    "image": "../assets/images/about-3.jpg",
    "imageAlt": "Dusty rose pleated dress with a bouquet of white tulips",
    "description": "A flowing rose-toned dress with softly gathered sleeves.",
    "interests": [
      "Dresses",
      "Modest wear",
      "Formal"
    ],
    "sizes": [
      "XS",
      "S",
      "M"
    ],
    "fit": "Regular",
    "label": "",
    "landingTag": "Rosewater Pleated Dress",
    "stockBySize": {
      "XS": 13,
      "S": 10,
      "M": 1
    }
  },
  {
    "productId": "look-04",
    "name": "The Blue-Hour Layers",
    "category": "Streetwear",
    "price": 1690,
    "rating": 5,
    "image": "../assets/images/about-4.jpg",
    "imageAlt": "Navy knit layered over a blue striped shirt with wide-leg jeans",
    "description": "A cozy navy knit layered over classic blue stripes and denim.",
    "interests": [
      "Streetwear",
      "Casual"
    ],
    "sizes": [
      "S",
      "M"
    ],
    "fit": "Relaxed",
    "label": "Loved",
    "landingTag": "The Blue-Hour Layers",
    "stockBySize": {
      "S": 19,
      "M": 13
    }
  },
  {
    "productId": "look-05",
    "name": "Tartan & Cashmere Mood",
    "category": "Modest wear",
    "price": 1890,
    "rating": 4.8,
    "image": "../assets/images/featured-look.jpg",
    "imageAlt": "Camel knit and tartan skirt styled with a leather bag",
    "description": "A warm knit and checked skirt, styled for slow autumn days.",
    "interests": [
      "Modest wear",
      "Casual"
    ],
    "sizes": [
      "M",
      "L",
      "XL"
    ],
    "fit": "Relaxed",
    "label": "",
    "stockBySize": {
      "M": 5,
      "L": 4,
      "XL": 20
    }
  },
  {
    "productId": "look-06",
    "name": "The Camel Atelier Coat",
    "category": "Modest wear",
    "price": 2390,
    "rating": 4.6,
    "image": "../assets/images/showcase-fit.jpg",
    "imageAlt": "Camel wrap coat on a dress form in an atelier",
    "description": "A softly structured wrap coat with an easy, timeless line.",
    "interests": [
      "Modest wear",
      "Formal"
    ],
    "sizes": [
      "XS",
      "S"
    ],
    "fit": "Slim",
    "label": "Almost gone",
    "stockBySize": {
      "XS": 1,
      "S": 20
    }
  },
  {
    "productId": "look-07",
    "name": "The Slouch Hobo",
    "category": "Bags",
    "price": 2890,
    "rating": 4.9,
    "image": "../assets/images/bag_1.jpeg",
    "imageAlt": "Soft dark espresso hobo shoulder bag on a light background",
    "description": "A softly slouched shoulder bag in a deep espresso finish.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "A little favourite",
    "stockBySize": {
      "One size": 20
    }
  },
  {
    "productId": "accessory-01",
    "name": "The Golden Hour Jewellery Edit",
    "category": "Accessories",
    "price": 1950,
    "rating": 4.9,
    "image": "../assets/images/acc_1.jpeg",
    "imageAlt": "Gold necklace, bracelets, earrings, ring, and watch arranged on linen",
    "description": "A polished edit of warm gold-toned everyday jewellery.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "The accessories edit",
    "stockBySize": {
      "One size": 15
    }
  },
  {
    "productId": "accessory-02",
    "name": "The Heirloom Pendant",
    "category": "Accessories",
    "price": 1150,
    "rating": 4.8,
    "image": "../assets/images/acc_2.jpeg",
    "imageAlt": "Layered delicate gold necklaces with natural stone pendants",
    "description": "Fine gold chains finished with luminous, softly shaped pendants.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 10
    }
  },
  {
    "productId": "accessory-03",
    "name": "Pearl & Gold Drops",
    "category": "Accessories",
    "price": 890,
    "rating": 4.9,
    "image": "../assets/images/acc_3.jpeg",
    "imageAlt": "Selection of sculptural gold and pearl drop earrings",
    "description": "A collected set of sculptural earrings in pearl and gold tones.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 20
    }
  },
  {
    "productId": "accessory-04",
    "name": "The Petal Claw Clip Set",
    "category": "Accessories",
    "price": 690,
    "rating": 4.7,
    "image": "../assets/images/acc_4.jpeg",
    "imageAlt": "Ivory and gold flower-shaped claw clips and hair accessories",
    "description": "Flower-shaped clips in soft ivory, pearl, and gold finishes.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "A little favourite",
    "stockBySize": {
      "One size": 15
    }
  },
  {
    "productId": "accessory-05",
    "name": "Tortoiseshell Daylight Frames",
    "category": "Accessories",
    "price": 1350,
    "rating": 4.8,
    "image": "../assets/images/acc_5.jpeg",
    "imageAlt": "Classic oval tortoiseshell eyeglasses on champagne satin",
    "description": "A classic oval frame in warm tortoiseshell acetate.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 10
    }
  },
  {
    "productId": "accessory-06",
    "name": "Mother-of-Pearl Rings",
    "category": "Accessories",
    "price": 980,
    "rating": 4.8,
    "image": "../assets/images/acc_6.jpeg",
    "imageAlt": "Delicate gold rings with irregular mother-of-pearl details",
    "description": "A delicate ring edit with luminous pearl and organic gold details.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 20
    }
  },
  {
    "productId": "accessory-07",
    "name": "The Honey Tortoise Edit",
    "category": "Accessories",
    "price": 2200,
    "rating": 4.7,
    "image": "../assets/images/acc_7.jpeg",
    "imageAlt": "Warm gold sunglasses, earrings, and a brown leather watch",
    "description": "Sunglasses and small golden details in a rich honey palette.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 15
    }
  },
  {
    "productId": "bag-02",
    "name": "The Burgundy Bow Hobo",
    "category": "Bags",
    "price": 3150,
    "rating": 4.8,
    "image": "../assets/images/bag_2.jpeg",
    "imageAlt": "Burgundy shoulder bag with a satin bow and silver bag charms",
    "description": "A deep burgundy shoulder bag with a playful bow and charm detail.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "New in",
    "stockBySize": {
      "One size": 17
    }
  },
  {
    "productId": "bag-03",
    "name": "Charm Garden Shoulder Bag",
    "category": "Bags",
    "price": 2750,
    "rating": 4.8,
    "image": "../assets/images/bag_3.jpeg",
    "imageAlt": "Textured brown shoulder bag decorated with playful miniature charms",
    "description": "A textured brown shoulder bag finished with a little charm collection.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 12
    }
  },
  {
    "productId": "bag-04",
    "name": "Moss Suede Hobo",
    "category": "Bags",
    "price": 3250,
    "rating": 4.9,
    "image": "../assets/images/bag_4.jpeg",
    "imageAlt": "Olive green suede shoulder bag with a soft heart bag charm",
    "description": "A roomy moss-green suede hobo with a soft, relaxed shape.",
    "interests": [
      "Accessories"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 7
    }
  },
  {
    "productId": "bag-05",
    "name": "Coffee Run Suede Bag",
    "category": "Bags",
    "price": 2650,
    "rating": 4.7,
    "image": "../assets/images/bag_5.jpeg",
    "imageAlt": "Compact brown suede shoulder bag carried on a casual coffee run",
    "description": "A compact suede shoulder bag for coffee stops and everyday plans.",
    "interests": [
      "Accessories",
      "Casual"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 17
    }
  },
  {
    "productId": "look-08",
    "name": "Midnight Tailored Set",
    "category": "Streetwear",
    "price": 1990,
    "rating": 4.7,
    "image": "../assets/images/about-2.jpg",
    "imageAlt": "Black tailored blazer and trousers with gold jewelry",
    "description": "A clean two-piece tailored look, finished with a gold necklace.",
    "interests": [
      "Streetwear",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "S": 4,
      "M": 3,
      "L": 14
    }
  },
  {
    "productId": "wedding-01",
    "name": "The Celeste Lace Gown",
    "category": "Wedding",
    "price": 18900,
    "rating": 4.9,
    "image": "../assets/images/wedding-look-01.jpg",
    "imageAlt": "Ivory long-sleeve lace wedding gown with a full skirt",
    "description": "An heirloom-inspired lace gown with a graceful full skirt.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "The bridal edit",
    "stockBySize": {
      "S": 8,
      "M": 19,
      "L": 0
    }
  },
  {
    "productId": "wedding-02",
    "name": "Veil of Petals",
    "category": "Wedding",
    "price": 22500,
    "rating": 4.9,
    "image": "../assets/images/wedding-look-02.jpg",
    "imageAlt": "Bride in a detailed lace gown with a delicate veil",
    "description": "A delicate lace bridal look finished with a soft veil.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M"
    ],
    "fit": "Slim",
    "label": "",
    "stockBySize": {
      "S": 17,
      "M": 11
    }
  },
  {
    "productId": "wedding-03",
    "name": "The Ivory Atelier Gown",
    "category": "Wedding",
    "price": 21400,
    "rating": 4.8,
    "image": "../assets/images/wedding-look-03.jpg",
    "imageAlt": "Classic lace wedding dress with a long veil in a dimly lit room",
    "description": "A romantic long-sleeve silhouette with a sweeping veil.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "M": 20,
      "L": 19
    }
  },
  {
    "productId": "wedding-04",
    "name": "Lumière Button-Back Gown",
    "category": "Wedding",
    "price": 19800,
    "rating": 4.8,
    "image": "../assets/images/wedding-look-04.jpg",
    "imageAlt": "Elegant long-sleeve wedding gown with a buttoned bodice",
    "description": "A refined lace bodice and softly sculpted full skirt.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "New in",
    "stockBySize": {
      "S": 18,
      "M": 3,
      "L": 11
    }
  },
  {
    "productId": "wedding-05",
    "name": "The Grand Ballroom Gown",
    "category": "Wedding",
    "price": 23900,
    "rating": 5,
    "image": "../assets/images/wedding-look-05.jpg",
    "imageAlt": "Embroidered bridal gown with a dramatic lace hem",
    "description": "A grand embroidered gown with a beautifully detailed train.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "M",
      "L"
    ],
    "fit": "Slim",
    "label": "",
    "stockBySize": {
      "M": 4,
      "L": 3
    }
  },
  {
    "productId": "wedding-06",
    "name": "Lily-of-the-Valley Gown",
    "category": "Wedding",
    "price": 17900,
    "rating": 4.7,
    "image": "../assets/images/wedding-look-06.jpg",
    "imageAlt": "Bride holding a small bouquet in an embroidered ivory gown",
    "description": "A floral embroidered gown paired with a petite bridal bouquet.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "S": 19,
      "M": 13,
      "L": 12
    }
  },
  {
    "productId": "bridesmaid-01",
    "name": "Merlot Drape Gown",
    "category": "Bride maids",
    "price": 4200,
    "rating": 4.9,
    "image": "../assets/images/bridmaide_1.jpeg",
    "imageAlt": "Deep burgundy bridesmaid gown with a draped shawl neckline",
    "description": "A rich merlot gown with graceful draping and a soft train.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Relaxed",
    "label": "Bridal party",
    "stockBySize": {
      "S": 12,
      "M": 6,
      "L": 5
    }
  },
  {
    "productId": "bridesmaid-02",
    "name": "Sage Riviera Gown",
    "category": "Bride maids",
    "price": 4600,
    "rating": 4.8,
    "image": "../assets/images/bridmaide_2.jpeg",
    "imageAlt": "Sage blue-green satin bridesmaid gown with a modest neckline",
    "description": "A softly luminous sage gown with a clean, flowing silhouette.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "XS",
      "S",
      "M"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "XS": 17,
      "S": 2,
      "M": 15
    }
  },
  {
    "productId": "bridesmaid-03",
    "name": "Buttercream Cape Dress",
    "category": "Bride maids",
    "price": 4350,
    "rating": 4.8,
    "image": "../assets/images/bridmaide_3.jpeg",
    "imageAlt": "Pale buttercream gown with an elegant cape sleeve",
    "description": "A light, graceful gown with a cape-like sleeve for a polished celebration look.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "S": 13,
      "M": 3,
      "L": 6
    }
  },
  {
    "productId": "bridesmaid-04",
    "name": "Ivory Ruffle Reverie",
    "category": "Bride maids",
    "price": 4100,
    "rating": 4.7,
    "image": "../assets/images/bridmaide_4.jpeg",
    "imageAlt": "Ivory chiffon bridesmaid gown with sheer sleeves and a ruffled waist",
    "description": "A romantic ivory chiffon gown with delicate ruffle detailing.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Relaxed",
    "label": "",
    "stockBySize": {
      "S": 5,
      "M": 16,
      "L": 3
    }
  },
  {
    "productId": "bridesmaid-05",
    "name": "Moonlit Embellished Gown",
    "category": "Bride maids",
    "price": 4750,
    "rating": 4.9,
    "image": "../assets/images/bridmaide_5.jpeg",
    "imageAlt": "Champagne gown with intricate beadwork at the waist",
    "description": "A softly glowing champagne gown finished with fine floral beadwork.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "M",
      "L"
    ],
    "fit": "Slim",
    "label": "The occasion edit",
    "stockBySize": {
      "M": 8,
      "L": 7
    }
  },
  {
    "productId": "bridesmaid-06",
    "name": "Rose Quartz Embroidery",
    "category": "Bride maids",
    "price": 4450,
    "rating": 4.8,
    "image": "../assets/images/bridmaide_7.jpeg",
    "imageAlt": "Blush pink bridesmaid gown with delicate floral embroidery",
    "description": "A blush-pink gown with delicate embroidery and an easy draped finish.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "S": 0,
      "M": 17,
      "L": 16
    }
  },
  {
    "productId": "bridesmaid-07",
    "name": "Silver Blue Sash Gown",
    "category": "Bride maids",
    "price": 4550,
    "rating": 4.7,
    "image": "../assets/images/bridmaide_8.jpeg",
    "imageAlt": "Slate blue draped gown with sparkling floral waist details",
    "description": "A cool slate-blue gown with a softly gathered waist and subtle sparkle.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M"
    ],
    "fit": "Slim",
    "label": "",
    "stockBySize": {
      "S": 1,
      "M": 9
    }
  },
  {
    "productId": "bridesmaid-08",
    "name": "Olive Atelier Drape Gown",
    "category": "Bride maids",
    "price": 4250,
    "rating": 4.8,
    "image": "../assets/images/bridmaide_9.jpeg",
    "imageAlt": "Olive green formal gown with a sculptural side drape",
    "description": "An earthy olive gown with sculptural draping and a polished finish.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "S": 7,
      "M": 2,
      "L": 17
    }
  },
  {
    "productId": "bridesmaid-09",
    "name": "Ivory Crystal Column Gown",
    "category": "Bride maids",
    "price": 4650,
    "rating": 4.8,
    "image": "../assets/images/bridmaide_6.jpeg",
    "imageAlt": "Ivory draped formal gown with delicate crystal floral embellishment",
    "description": "A refined ivory column silhouette with delicate beaded floral details.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "S",
      "M"
    ],
    "fit": "Slim",
    "label": "",
    "stockBySize": {
      "S": 16,
      "M": 10
    }
  },
  {
    "productId": "bridesmaid-10",
    "name": "The Sculpted Ruffle Gown",
    "category": "Bride maids",
    "price": 4950,
    "rating": 4.9,
    "image": "../assets/images/bridmaide_10.jpeg",
    "imageAlt": "Champagne formal gown with a sculpted bodice and cascading ruffle skirt",
    "description": "A statement champagne gown with a structured bodice and cascading layers.",
    "interests": [
      "Dresses",
      "Formal"
    ],
    "sizes": [
      "M",
      "L"
    ],
    "fit": "Regular",
    "label": "Occasion favourite",
    "stockBySize": {
      "M": 4,
      "L": 20
    }
  },
  {
    "productId": "flowers-01",
    "name": "Lavender & Ivory Hand-tied Bouquet",
    "category": "Flowers",
    "price": 1850,
    "rating": 4.9,
    "image": "../assets/images/flower_1.jpeg",
    "imageAlt": "Lavender, ivory, and pale pink hand-tied flower bouquet",
    "description": "A full pastel bouquet with lavender blooms, ivory roses, and soft greenery.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "A little favourite",
    "stockBySize": {
      "One size": 14
    }
  },
  {
    "productId": "flowers-02",
    "name": "Bluebell Garden Bouquet",
    "category": "Flowers",
    "price": 1650,
    "rating": 4.8,
    "image": "../assets/images/flower_2.jpeg",
    "imageAlt": "Blue and white wildflower bouquet with eucalyptus",
    "description": "An airy blue-and-white gathering of garden flowers and fresh foliage.",
    "interests": [
      "Accessories",
      "Casual"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 9
    }
  },
  {
    "productId": "flowers-03",
    "name": "White Lily & Delphinium",
    "category": "Flowers",
    "price": 2100,
    "rating": 4.9,
    "image": "../assets/images/flower_3.jpeg",
    "imageAlt": "White lilies and roses with blue flowers in a bouquet",
    "description": "Sculptural white lilies and roses set among delicate blue blooms.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "The garden edit",
    "stockBySize": {
      "One size": 19
    }
  },
  {
    "productId": "flowers-04",
    "name": "Pastel Peony Vase",
    "category": "Flowers",
    "price": 2350,
    "rating": 4.8,
    "image": "../assets/images/flower_4.jpeg",
    "imageAlt": "Pastel pink, ivory, and blue flowers arranged in a white vase",
    "description": "A soft pastel arrangement styled in a classic white vase.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 14
    }
  },
  {
    "productId": "flowers-05",
    "name": "Spring Reverie Bouquet",
    "category": "Flowers",
    "price": 2200,
    "rating": 4.9,
    "image": "../assets/images/flower_5.jpeg",
    "imageAlt": "Blush roses and spring flowers in soft pastel colors",
    "description": "Blush roses, pale blue blossoms, and tender spring greenery.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 9
    }
  },
  {
    "productId": "flowers-06",
    "name": "The Soft Ceremony Bouquet",
    "category": "Flowers",
    "price": 2450,
    "rating": 4.8,
    "image": "../assets/images/flower_6.jpeg",
    "imageAlt": "Romantic blush and blue bridal bouquet against a light backdrop",
    "description": "A light-catching arrangement in blush, lilac, and powder blue.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "Made for the moment",
    "stockBySize": {
      "One size": 19
    }
  },
  {
    "productId": "flowers-07",
    "name": "Lavender Whisper Bouquet",
    "category": "Flowers",
    "price": 1750,
    "rating": 4.7,
    "image": "../assets/images/flower_8.jpeg",
    "imageAlt": "Soft lilac and white flowers gathered into a lavender bouquet",
    "description": "A relaxed lavender-toned bouquet with delicate white accents.",
    "interests": [
      "Accessories",
      "Casual"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 14
    }
  },
  {
    "productId": "flowers-08",
    "name": "Cloud of Baby’s Breath",
    "category": "Flowers",
    "price": 1450,
    "rating": 4.8,
    "image": "../assets/images/flower_9.jpeg",
    "imageAlt": "A rounded cloudlike bouquet of white baby’s breath",
    "description": "A graceful, all-white bouquet of airy baby’s breath tied with a sheer ribbon.",
    "interests": [
      "Accessories",
      "Formal"
    ],
    "sizes": [
      "One size"
    ],
    "fit": "One size",
    "label": "",
    "stockBySize": {
      "One size": 9
    }
  },
  {
    "productId": "sports-01",
    "name": "Cocoa Sculpt Set",
    "category": "Sportswear",
    "price": 2800,
    "rating": 4.9,
    "image": "../assets/images/brown_sportsware.jpeg",
    "imageAlt": "Chocolate brown sports bra and leggings styled with neutral training accessories",
    "description": "A rich cocoa matching set with the essentials for an easy studio day.",
    "interests": [
      "Activewear"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Slim",
    "label": "Made to move",
    "stockBySize": {
      "S": 0,
      "M": 8,
      "L": 2
    }
  },
  {
    "productId": "sports-02",
    "name": "Midnight Track Edit",
    "category": "Sportswear",
    "price": 2450,
    "rating": 4.8,
    "image": "../assets/images/navyblue_sportsware.jpeg",
    "imageAlt": "Navy track jacket and relaxed track pants styled with trainers",
    "description": "A sporty two-piece track look with a relaxed, street-ready feel.",
    "interests": [
      "Activewear",
      "Streetwear"
    ],
    "sizes": [
      "XS",
      "S",
      "M"
    ],
    "fit": "Relaxed",
    "label": "",
    "stockBySize": {
      "XS": 18,
      "S": 16,
      "M": 2
    }
  },
  {
    "productId": "sports-03",
    "name": "Matcha Studio Co-ord",
    "category": "Sportswear",
    "price": 2650,
    "rating": 4.8,
    "image": "../assets/images/mintgreen_sportsware.jpeg",
    "imageAlt": "Pale mint training top and leggings with coordinating trainers",
    "description": "A fresh mint training set, finished with light layers and everyday movement in mind.",
    "interests": [
      "Activewear"
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "fit": "Slim",
    "label": "Soft performance",
    "stockBySize": {
      "S": 8,
      "M": 19,
      "L": 2
    }
  },
  {
    "productId": "sports-04",
    "name": "Olive Motion Set",
    "category": "Sportswear",
    "price": 2550,
    "rating": 4.7,
    "image": "../assets/images/olive_sportsware.jpeg",
    "imageAlt": "Olive green sports bra and leggings styled with trainers",
    "description": "An earthy olive set for a comfortable studio-to-street routine.",
    "interests": [
      "Activewear"
    ],
    "sizes": [
      "XS",
      "S",
      "M"
    ],
    "fit": "Regular",
    "label": "",
    "stockBySize": {
      "XS": 1,
      "S": 17,
      "M": 11
    }
  }
];
