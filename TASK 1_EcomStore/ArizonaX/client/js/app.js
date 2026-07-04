const state = {
  token: localStorage.getItem('arizonaxToken'),
  user: null,
  products: [],
  orders: [],
  search: '',
  category: 'All',
};

const elements = {
  productGrid: document.getElementById('productGrid'),
  filterBar: document.getElementById('filterBar'),
  searchInput: document.getElementById('searchInput'),

  cartButton: document.getElementById('cartButton'),
  wishlistNavButton: document.getElementById('wishlistNavButton'),
  cartCount: document.getElementById('cartCount'),
  wishlistCount: document.querySelectorAll('.wishlist-count'),
  orderHistory: document.getElementById('orderHistory'),
  ordersList: document.getElementById('ordersList'),
  hideOrdersButton: document.getElementById('hideOrdersButton'),
  shopNowButton: document.getElementById('shopNowButton'),
  exploreButton: document.getElementById('exploreButton'),
  viewOrdersButton: document.getElementById('viewOrdersButton'),
  messageToast: document.getElementById('messageToast'),
};

const DEFAULT_PRODUCTS = [
  {id:1,name:"Premium Running Shoes",category:"Wearables",description:"Lightweight breathable running shoes with responsive cushioning.",price:129.99,stock:50,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(262%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(254%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(262%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(254%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EPremium%20Running%20Shoes%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:"Best Seller"},
  {id:2,name:"Classic Leather Sneakers",category:"Accessories",description:"Timeless leather sneakers that pair perfectly with casual or smart outfits.",price:99.99,stock:45,rating:5,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(225%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(225%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(225%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(225%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EClassic%20Leather%20Sneakers%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:"New"},
  {id:3,name:"Wireless Bluetooth Headphones",category:"Electronics",description:"Noise-cancelling over-ear headphones with 30-hour battery life and deep bass.",price:199.99,stock:40,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(303%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(111%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(303%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(111%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EWireless%20Bluetooth%20Headphones%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:4,name:"Smart Fitness Watch",category:"Wearables",description:"Track your heart rate steps and sleep with this sleek waterproof smartwatch.",price:149.99,stock:35,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(8%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(16%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(8%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(16%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3ESmart%20Fitness%20Watch%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:"Sale"},
  {id:5,name:"Slim Casual Chinos",category:"Accessories",description:"Comfortable stretch chino pants in a modern slim fit perfect for work or weekend.",price:59.99,stock:30,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(72%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(144%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(72%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(144%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3ESlim%20Casual%20Chinos%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:6,name:"Merino Wool Sweater",category:"Accessories",description:"Ultra-soft merino wool crewneck sweater that keeps you warm without the bulk.",price:89.99,stock:25,rating:5,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(210%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(330%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(210%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(330%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EMerino%20Wool%20Sweater%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:"Best Seller"},
  {id:7,name:"Leather Crossbody Bag",category:"Accessories",description:"Genuine leather crossbody bag with adjustable strap and multiple compartments.",price:79.99,stock:40,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(211%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(107%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(211%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(107%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3ELeather%20Crossbody%20Bag%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:8,name:"UV Protection Sunglasses",category:"Accessories",description:"Polarized sunglasses with UV400 protection and lightweight titanium frame.",price:49.99,stock:50,rating:3,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(78%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(246%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(78%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(246%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EUV%20Protection%20Sunglasses%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:9,name:"Running Shorts Pro",category:"Wearables",description:"Lightweight quick-dry shorts with built-in liner and zip pocket for essentials.",price:39.99,stock:60,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(157%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(269%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(157%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(269%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3ERunning%20Shorts%20Pro%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:10,name:"Stainless Steel Water Bottle",category:"Accessories",description:"Double-wall insulated bottle keeps drinks cold 24h or hot 12h BPA-free.",price:34.99,stock:40,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(342%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(54%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(342%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(54%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EStainless%20Steel%20Water%20Bottle%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:11,name:"Portable Bluetooth Speaker",category:"Electronics",description:"Waterproof portable speaker with 360-degree sound and 20-hour battery.",price:69.99,stock:50,rating:4,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(8%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(16%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(8%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(16%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EPortable%20Bluetooth%20Speaker%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:""},
  {id:12,name:"Hiking Boots",category:"Travel",description:"Durable waterproof hiking boots with ankle support and rugged outsole.",price:159.99,stock:60,rating:5,image:"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22600%22%20viewBox%3D%220%200%20800%20600%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20style%3D%22stop-color%3Ahsl(257%2C40%25%2C12%25)%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20style%3D%22stop-color%3Ahsl(289%2C30%25%2C16%25)%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22800%22%20height%3D%22600%22%20fill%3D%22url(%23g)%22%20rx%3D%220%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2290%22%20fill%3D%22none%22%20stroke%3D%22hsl(257%2C60%25%2C45%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.3%22%2F%3E%3Ccircle%20cx%3D%22400%22%20cy%3D%22300%22%20r%3D%2260%22%20fill%3D%22none%22%20stroke%3D%22hsl(289%2C50%25%2C40%25)%22%20stroke-width%3D%221%22%20opacity%3D%220.2%22%2F%3E%3Ctext%20x%3D%22400%22%20y%3D%22285%22%20fill%3D%22%23fff%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2222%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%20opacity%3D%220.9%22%3EHiking%20Boots%3C%2Ftext%3E%3Ctext%20x%3D%22400%22%20y%3D%22330%22%20fill%3D%22rgba(255%2C255%2C255%2C0.35)%22%20font-family%3D%22Inter%2Csans-serif%22%20font-size%3D%2214%22%20text-anchor%3D%22middle%22%3EARIZONAX%3C%2Ftext%3E%3C%2Fsvg%3E",badge:"New"},
];

const apiRequest = async (endpoint, options = {}) => {
  const url = `/api/${endpoint}`;
  const headers = { 'Content-Type': 'application/json' };
  if (state.token && !state.token.startsWith('local-')) headers.Authorization = `Bearer ${state.token}`;
  if (options.body) options.body = JSON.stringify(options.body);
  const response = await fetch(url, { headers, ...options });
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  let data;
  if (contentType.includes('application/json') || contentType.includes('json')) {
    try { data = JSON.parse(text); } catch { throw new Error(`Invalid JSON response from ${url}`); }
  } else { throw new Error(`Non-JSON response from ${url}`); }
  if (!response.ok) throw new Error(data.message || `Request failed ${response.status}`);
  return data;
};

const showMessage = (message) => {
  elements.messageToast.textContent = message;
  elements.messageToast.classList.remove('hidden');
  setTimeout(() => elements.messageToast.classList.add('hidden'), 2800);
};

const updateAuthDisplay = () => {
  if (typeof ArizonaXAuth !== 'undefined') {
    ArizonaXAuth.updateUI();
  }
};

const fetchProfile = async () => {
  if (state.token && state.token.startsWith('local-')) {
    state.token = null;
    state.user = null;
    localStorage.removeItem('arizonaxToken');
    updateAuthDisplay();
    return;
  }
  try {
    const user = await apiRequest('auth/profile');
    state.user = user;
    if (!state.token && user.token) { state.token = user.token; localStorage.setItem('arizonaxToken', user.token); }
    if (typeof ArizonaXAuth !== 'undefined') {
      ArizonaXAuth.setSession({ _id: user._id, name: user.username || user.name, email: user.email }, state.token);
    }
    updateAuthDisplay();
    return;
  } catch {}
  const local = (() => { try { return JSON.parse(localStorage.getItem('arizonaxCurrentUser')); } catch { return null; } })();
  if (local && localStorage.getItem('arizonaxToken')) {
    state.user = local;
    state.token = localStorage.getItem('arizonaxToken');
  } else {
    state.token = null;
    state.user = null;
    localStorage.removeItem('arizonaxToken');
  }
  updateAuthDisplay();
};

const UNSPLASH_BASE = 'https://images.unsplash.com/photo-';
const UNSPLASH_PARAMS = '?w=800&h=600&fit=crop&q=85&auto=format';

const PRODUCT_IMAGE_POOLS = [
  {
    match: /earbud|headphone|headset|audio|airpod/i,
    labels: ['Front Angle', 'Side Profile', 'Close-up Detail', 'Lifestyle Shot', 'Charging Case'],
    photos: [
      '1505740420928-5e560c06d30e', '1583394838336-acd977736f90',
      '1493225457124-a3eb161ffa5f', '1524678606370-a47ad25cb82a',
      '1487215078519-e21cc028cb29', '1556228578-0d85b1a4d571',
      '1606220835541-f3fad9c5e68d', '1590658268037-6bf12f032f55'
    ]
  },
  {
    match: /smartwatch|watch.*band|fitness.*(band|tracker)|smart.*ring|smart.*glasses|posture correct|wrist.*brace|yoga|cycling.*glove/i,
    labels: ['Front Display', 'On Wrist View', 'Side Profile', 'Angle View', 'Detail Close-up'],
    photos: [
      '1546868871-af0de0ae72cf', '1524592094714-0f0654e20314',
      '1579586337273-3e8064be1d0b', '1508685096489-7aacd43bd3b1',
      '1575311373937-040b8e3fd6ce', '1606400026230-45752e5f2010',
      '1575052814086-f385e2e2ad1b', '1542496657-34cf9b1d3e80'
    ]
  },
  {
    match: /laptop|notebook|computer|ultrabook|e.?reader/i,
    labels: ['Front Open View', 'Side Profile', 'Keyboard Angle', 'Workspace Setup', 'Ports & Design'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1515378791036-2f8d3c3d1b5a', '1587829741301-dc798b83add3',
      '1498050108023-c5249f4df085', '1603302573415-e5b82a5b3be2'
    ]
  },
  {
    match: /phone|smartphone|mobile|phone.?case/i,
    labels: ['Front Display', 'Back Panel', 'Side Profile', 'Hand-held View', 'Angle View'],
    photos: [
      '1592750475338-74b7b21085ab', '1511707171634-5f897ff02aa9',
      '1601784551446-20c9e07cdbdb', '1580910051074-3eb694886505',
      '1609922434779-2e6f0b5b8e5f', '1556656794-66b9e1c1e5ad',
      '1549490349-4a5a2e7c6c5b', '1605464315546-6f8e0a7b8c9d'
    ]
  },
  {
    match: /tablet|ipad|kindle|e.?reader|stylus/i,
    labels: ['Front View', 'Side View', 'Stylus Usage', 'Productivity Setup', 'Close-up Image'],
    photos: [
      '1587033142673-f0a8d025a2fe', '1561150212-60b9f8f91a5d',
      '1646861979852-8de9ae7e2981', '1587698223275-38c1b3bc6e1c',
      '1544723798-6aa6a5b5ab16', '1587033142673-f0a8d025a2fe',
      '1561150212-60b9f8f91a5d', '1646861979852-8de9ae7e2981'
    ]
  },
  {
    match: /keyboard/i,
    labels: ['Top View', 'RGB Lighting', 'Keycap Close-up', 'Side Angle', 'Desk Setup View'],
    photos: [
      '1541140532154-b024d1c0a78c', '1618384887929-16ec33fab9ef',
      '1595225476474-87563907a212', '1498050108023-c5249f4df085',
      '1587829741301-dc798b83add3', '1613141411244-0e4ac259d217',
      '1527814050087-3793815479db', '1531746790095-e5cb1574fc2f'
    ]
  },
  {
    match: /mouse/i,
    labels: ['Top View', 'Side View', 'RGB Lighting', 'Hand Usage View', 'Detail Close-up'],
    photos: [
      '1615663245857-ac93bb7c39e7', '1527814050087-3793815479db',
      '1531746790095-e5cb1574fc2f', '1613141411244-0e4ac259d217',
      '1593305841991-05c297ba4575', '1615663245857-ac93bb7c39e7',
      '1527814050087-3793815479db', '1531746790095-e5cb1574fc2f'
    ]
  },
  {
    match: /gaming.*chair|chair|ergonomic.*seat/i,
    labels: ['Front View', 'Side View', 'Back View', 'Reclined Position', 'Setup Environment'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1614621041178-99486b5e9c9b',
      '1629425731653-2e0a893afb11', '1496181133206-80ce9b88a853',
      '1527864550417-7fd91fc51a46', '1593642632559-0c6d3fc62b89',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643'
    ]
  },
  {
    match: /gaming.*desk|desk|standing.*desk|table/i,
    labels: ['Front View', 'Side View', 'RGB Lighting View', 'Setup View', 'Close-up Detail'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1527864550417-7fd91fc51a46',
      '1498050108023-c5249f4df085', '1587829741301-dc798b83add3',
      '1499750310107-5fef28a66643', '1517336714731-489689fd1ca8',
      '1525547719571-a2d4ac8945e2', '1496181133206-80ce9b88a853'
    ]
  },
  {
    match: /monitor|display|screen/i,
    labels: ['Front View', 'Side View', 'Back Ports View', 'Gaming Setup View', 'Angle View'],
    photos: [
      '1593642632559-0c6d3fc62b89', '1614621041178-99486b5e9c9b',
      '1629425731653-2e0a893afb11', '1498050108023-c5249f4df085',
      '1527864550417-7fd91fc51a46', '1517336714731-489689fd1ca8',
      '1496181133206-80ce9b88a853', '1499750310107-5fef28a66643'
    ]
  },
  {
    match: /backpack|bag|luggage|suitcase|carry.?on|duffel|packing|cube|toiletry|crossbody/i,
    labels: ['Front View', 'Side View', 'Back View', 'Interior View', 'Travel Setup'],
    photos: [
      '1553062407-98eeb64c6a62', '1627123424574-724758594e93',
      '1547940400-2b7e7b35073b', '1622560480605-d83c853bc5c3',
      '1607083206968-0f4e81b7d3cf', '1581606789028-ae2cb42f14da',
      '1548133464-29d1a5ef5f5c', '1565026057447-bc90a3dceb87'
    ]
  },
  {
    match: /shoe|boot|sneaker|running.*shoe|hiking.*boot/i,
    labels: ['Front View', 'Side Profile', 'Top Down View', 'Angle View', 'Detail Close-up'],
    photos: [
      '1542291026-7eec264c27ff', '1595950659906-2ff3f7617009',
      '1491553895911-0055f2b4c3a7', '1562183241-bf0a81ddee8c',
      '1608237628427-c2bf2b2e8d3c', '1543508282-603f4a8563e2',
      '1606107557181-6ea13732671e', '1499019542656-0c0f8c4c6b5a'
    ]
  },
  {
    match: /speaker|bluetooth.*speaker|soundbar|sound/i,
    labels: ['Front View', 'Side Angle', 'Top View', 'Portable Setup', 'Detail View'],
    photos: [
      '1608043152269-423dbba4e7e1', '1606220835541-f3fad9c5e68d',
      '1556228578-0d85b1a4d571', '1536511133176-36b57bde7a7f',
      '1514322244652-2dfaf2b06063', '1608043152269-423dbba4e7e1',
      '1606220835541-f3fad9c5e68d', '1556228578-0d85b1a4d571'
    ]
  },
  {
    match: /sunglass|glasses|eyewear/i,
    labels: ['Front View', 'Side Angle', 'Top View', 'Lifestyle Shot', 'Detail Close-up'],
    photos: [
      '1572635196237-14b3f281503f', '1508292002201-2b54d5e1b5d4',
      '1574258666126-1c6b5e5b3e4f', '1521442841620-6c4e1b5d8f9a',
      '1508292002201-2b54d5e1b5d4', '1572635196237-14b3f281503f',
      '1521442841620-6c4e1b5d8f9a', '1574258666126-1c6b5e5b3e4f'
    ]
  },
  {
    match: /wallet|keychain|belt|beanie|hat|watch.?band/i,
    labels: ['Front View', 'Interior View', 'Side View', 'Detail Close-up', 'Lifestyle Shot'],
    photos: [
      '1606503825008-909a67e63c3d', '1532453288672-3a27e9be9eff',
      '1607083206968-0f4e81b7d3cf', '1601784551446-20c9e07cdbdb',
      '1572635196237-14b3f281503f', '1606503825008-909a67e63c3d',
      '1532453288672-3a27e9be9eff', '1607083206968-0f4e81b7d3cf'
    ]
  },
  {
    match: /hub|charger|adapter|cable|power.*bank|ssd|webcam|noise sensor/i,
    labels: ['Front View', 'Side View', 'Ports & Connections', 'Usage Setup', 'Detail Close-up'],
    photos: [
      '1608043152269-423dbba4e7e1', '1623308684976-234d1b1e3a90',
      '1516035069371-29a1b244cc32', '1608043152269-423dbba4e7e1',
      '1591206521749-3f8651d9b167', '1623308684976-234d1b1e3a90',
      '1516035069371-29a1b244cc32', '1591206521749-3f8651d9b167'
    ]
  },
  {
    match: /lamp|light.*strip|rgb.*light|lighting/i,
    labels: ['Front View', 'Side View', 'Lighting Effect', 'Setup View', 'Angle View'],
    photos: [
      '1507473885765-e6ed057ab6fe', '1541140532154-b024d1c0a78c',
      '1498050108023-c5249f4df085', '1527864550417-7fd91fc51a46',
      '1517336714731-489689fd1ca8', '1507473885765-e6ed057ab6fe',
      '1541140532154-b024d1c0a78c', '1498050108023-c5249f4df085'
    ]
  },
  {
    match: /bottle|water.*bottle|drinkware|thermos|flask|mug/i,
    labels: ['Front View', 'Side View', 'Cap Detail', 'Lifestyle Use', 'Angle View'],
    photos: [
      '1602143407157-4f0c0e1b8a8f', '1548834971-7c6b3c8f4f8a',
      '1570832901688-4e3a2e0f3a1d', '1603049898191-5e8b4d7f3c2a',
      '1570832901688-4e3a2e0f3a1d', '1602143407157-4f0c0e1b8a8f',
      '1548834971-7c6b3c8f4f8a', '1603049898191-5e8b4d7f3c2a'
    ]
  },
  {
    match: /clothes|shirt|sweater|chino|short|pant|jacket|hoodie|jean|dress|sock|t.?shirt|fashion|outfit|apparel|wearable.*cloth/i,
    labels: ['Front View', 'Back View', 'Side View', 'Detail Close-up', 'Lifestyle Shot'],
    photos: [
      '1564257631218-0ebdc20c3711', '1523381210434-271fe8c2ff9a',
      '1555041469-a8f2e6f6b5f2', '1596755383794-565a16e35f5b',
      '1564585997738-57d0e71f8cf6', '1564257631218-0ebdc20c3711',
      '1523381210434-271fe8c2ff9a', '1555041469-a8f2e6f6b5f2'
    ]
  },
  {
    match: /whiteboard|file.*organizer|cable.*management|book.*stand/i,
    labels: ['Front View', 'Setup View', 'Angle View', 'Detail View', 'Workspace View'],
    photos: [
      '1587829741301-dc798b83add3', '1544816155-12df9643f363',
      '1498050108023-c5249f4df085', '1499750310107-5fef28a66643',
      '1517336714731-489689fd1ca8', '1587829741301-dc798b83add3',
      '1544816155-12df9643f363', '1498050108023-c5249f4df085'
    ]
  },
  {
    match: /controller|gamepad/i,
    labels: ['Front View', 'Side View', 'Top View', 'Hand-held View', 'Angle View'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1587829741301-dc798b83add3', '1496181133206-80ce9b88a853',
      '1525547719571-a2d4ac8945e2', '1517336714731-489689fd1ca8'
    ]
  },
  {
    match: /passport|travel.*pillow|travel.*adapter/i,
    labels: ['Front View', 'Side View', 'Opened View', 'Travel Setup', 'Detail Close-up'],
    photos: [
      '1532453288672-3a27e9be9eff', '1548133464-29d1a5ef5f5c',
      '1608043152269-423dbba4e7e1', '1553062407-98eeb64c6a62',
      '1627123424574-724758594e93', '1532453288672-3a27e9be9eff',
      '1548133464-29d1a5ef5f5c', '1608043152269-423dbba4e7e1'
    ]
  },
  {
    match: /camera|lens|gopro|dslr|camcorder|photography/i,
    labels: ['Front View', 'Side View', 'Top Controls', 'Lens Close-up', 'Usage Setup'],
    photos: [
      '1516035069371-29a1b244cc32', '1502920911551-f06c6d9c0b8a',
      '1507003211169-0a1dd7228f2d', '1526170375885-6d8b6c9e4f7a',
      '1510127682645-50a42c0f8e9d', '1516035069371-29a1b244cc32',
      '1502920911551-f06c6d9c0b8a', '1507003211169-0a1dd7228f2d'
    ]
  },
  {
    match: /.*/,
    labels: ['Front View', 'Side View', 'Detail View', 'Lifestyle Shot', 'Angle View'],
    photos: [
      '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
      '1517336714731-489689fd1ca8', '1499750310107-5fef28a66643',
      '1587829741301-dc798b83add3', '1498050108023-c5249f4df085',
      '1515378791036-2f8d3c3d1b5a', '1527864550417-7fd91fc51a46'
    ]
  }
];

const poolHash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0; }
  return Math.abs(h);
};

const getProductImages = (product) => {
  const name = product.name || 'ArizonaX Product';
  if (/power.?bank/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNsRyLG0XD9_wVrTYnmhvwr3q9ZoHBMQYp1Z-M_6NNPXDftvo8aJlDIsXy&s=10',
      'https://i5.walmartimages.com/asr/f8ec90c3-c249-4eab-a920-70ae9645d296.d84190ebf6f60e61e76b2ed38b6c6c4a.jpeg?odnHeight=328&odnWidth=328&odnBg=FFFFFF',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNi-_NtMUH5YDo3udIHjTd5kkhKF0JJlKMWZB8BZNpcl8Q8Es41US6gDSK&s=10'
    ];
  }
  if (/toiletry.?bag/i.test(name)) {
    return [
      'https://img.magnific.com/free-psd/brown-canvas-toiletry-bag-with-leather-handle_84443-81445.jpg?semt=ais_hybrid&w=740&q=80',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY1-n3YGAMlBGcZ1kVDDIwiGzFpBm_DvPVKDeZQOyJNQ&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLvNX4AwzwizWCLjVHBjS7ws3LdOB4I06ynI82VrbIvl8VpsMggYki4kE&s=10'
    ];
  }
  if (/book.?stand/i.test(name)) {
    return [
      'https://t4.ftcdn.net/jpg/18/91/52/61/360_F_1891526162_lTc4RS0DfhWVWAzjWYAQCo9dxrkOjWn8.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8FaznegZxJz-EJ8s_Q-G3ckN0vxa1LOWtu8bOJ-YOFVQ6gIPfaAyweJQm&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjpAfdsQ7jAA6KDoSYpdcnEyNYTmZuJmLJ57FKuKjCBladch3WAQE04Vo&s=10'
    ];
  }
  if (/cycling.?glove/i.test(name)) {
    return [
      'https://cdn11.bigcommerce.com/s-cmcj94sbu5/images/stencil/1280x1280/products/2923/34148/CottonCrochet_DoubleLayerLeather_CyclingGloves_Icon_Gray__22397.1760103398.jpg?c=2',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS09DKfWaX5ca2huCbAIwUIa_HvaqRW1H7irIfk3r4wcP7b162YWbKLRk4&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIrpuKTffcbSMrgeyN3vM8iZ8cBC-gl8-Txf7k0uXcGrB6IzggRnJRxnU&s=10'
    ];
  }
  if (/desk.?lamp|lamp.*desk/i.test(name)) {
    return [
      'https://aspen-creative.com/cdn/shop/products/40041-1_580x.jpg?v=1603845108',
      'https://img.magnific.com/free-photo/vintage-desk-lamp-illuminating-dark_53876-96921.jpg?semt=ais_hybrid&w=740&q=80',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvJQ_b52Kvk4zA_XraynRWEtSz4o2ZQDa1Ylnh3_fS5Q&s'
    ];
  }
  if (/e.?reader/i.test(name)) {
    return [
      'https://vader-prod.s3.amazonaws.com/1730401845-615LL9HTHbL.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpMNpqk8R6Gj0RKOj-XpA7sZUrQL3jV3Jt46eLG0a4oBllGBG52BdNxg0&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRys7mVS54cYnV6YZWZDO5OVJUEIVhwcR-2yy41VQvV9MI9y-Q6k8yepNaw&s=10'
    ];
  }
  if (/keychain/i.test(name)) {
    return [
      'https://cdn11.bigcommerce.com/s-kxrhbiaqh9/images/stencil/1280x1280/products/908/1273/CCP-KT-091-21__05687.1713981491.jpg?c=1',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSw8gKYw7zr2AxBJayuKJXw8ghYAcldnjnNc-b-u1WNXg&s',
      'https://i.etsystatic.com/6126524/c/2153/1709/0/926/il/ab0520/5928927733/il_340x270.5928927733_33b4.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRscLN3ZtJyJBK_UjTB-duBeuWqqyyeJW68rAoI5C3quA&s=10'
    ];
  }
  if (/rgb.?light.?strip/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTr9m-QUPn1wanKkSM7-TB611lPZ-13J4tEiCkSA19YTLcijCuhR2BkDZmX&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIRx6V0fHSWa4bj37rMSf2uUF0rxbjkOPz9cd9ef6yWQ&s',
      'https://basitcomputers.com/wp-content/uploads/2022/09/AA-401-PC-RGB-LED-STRIP.png'
    ];
  }
  if (/packing.?cube/i.test(name)) {
    return [
      'https://www.gonexsport.com/cdn/shop/files/packing-cubes-that-compress.jpg?v=1734317628&width=416',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKxfKE5IBfQyx9vueTUO9Zcpr1ByQ-vFtUwj5evo15RT7lxLL2FXlOrh0&s=10'
    ];
  }
  if (/cable.?management/i.test(name)) {
    return [
      'https://arozzi.se/cdn/shop/files/AZ-CK-BK-01.jpg?v=1747809048&width=2048',
      'https://m.media-amazon.com/images/I/51Udp3Kz1fL.jpg'
    ];
  }
  if (/posture.?correct/i.test(name)) {
    return [
      'https://exoposture.com/cdn/shop/files/Beige1.jpg?v=1760724174',
      'https://m.media-amazon.com/images/I/814-QB-iSXL._AC_UF1000,1000_QL80_.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9VcIb8iHde3Zwak37rgD9DRJFZVp_EmRrhlwTR3S6LSIFEP4yxGGg9gQ&s=10'
    ];
  }
  if (/noise.?sensor/i.test(name)) {
    return [
      'https://www.crysound.com/wp-content/uploads/2026/02/CRY2110-Noise-Sensor.webp',
      'https://www.ato.com/Content/Images/uploaded/product/noise-sensor-size.jpg',
      'https://www.ato.com/content/images/thumbs/0021834_noise-sensor-stainless-steel-rs485_415.jpeg'
    ];
  }
  if (/backpack|bag.*arizona/i.test(name)) {
    return [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop&q=85&auto=format',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSB3eOMHn401UxHmajA3-yraFgnGOSIAdfNDdvusQfLH3Vs-3XBNZZnmHw&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4918uOr-f2p7dGNDBlcScPOxiqmNhXVKJ9kLl8L-6Ug&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsF_aAI6wuj3XH42tdN53R5412ei1ZKNdUnXBfmYwM2w&s'
    ];
  }
  if (/beanie/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlLTic_KNFONk6JSc8SVtvO2EWmNiOaiq0UMBtnHEpZ0bnhbgB0Tsi7y18&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5MtgrDrOYKMoIep0l_AC8YZlEunkwo39K3OhBG66Azw&s',
      'https://aztroopers.org/wp-content/uploads/mockup-52887e5b-510x510.jpg'
    ];
  }
  if (/bluetooth.?speaker/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfbA7_hK_mPGOfbGuWjVxwz_61OOH5GFV9ykoLNNwqjaPIYUPI663CJ-r7&s=10',
      'https://fanatics.frgimages.com/arizona-state-sun-devils/keyscaper-arizona-state-sun-devils-bluetooth-ipx7-linen-print-waterproof-speaker_ss5_p-203360335+pv-1+u-jcxbns3zqis1fvvm0rby+v-sg2ggwmlhi0abqmfh5gx.jpg?_hv=2&w=1018',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp_jQk7M_x7RCJ2J-vxEr5sRr3vlPGrbmZ6KIBMobe3I6wq95Wo20eVLM6&s=10'
    ];
  }
  if (/gaming.?chair/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0FK557H7ASXShiE_g3s-J2eznk20bH2fmCh-LLaO3Q6ri8Lr90d2-04Y&s=10',
      'https://m.media-amazon.com/images/I/61ZzL8th0RL._AC_UF894,1000_QL80_.jpg',
      'https://saabpakistan.com/cdn/shop/files/blue_2_11zon.png?v=1770792372'
    ];
  }
  if (/gaming.?controller|controller.*gaming/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYSULTBbjs7kUgVD2wg0e_l4uX6kKt6MJY93apBV26fVy700dcPvXw85cR&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvaVg9DUd9A1ljOf7zbS72-4W9NE2Z9soEPn3n3sULag&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTC-B9iRgQyolgpMT1ADUA0rwFATIzDGo6PueJglCAdrkTo4yN2J0mLOCEP&s=10'
    ];
  }
  if (/travel.?pillow|pillow.*travel/i.test(name)) {
    return [
      'https://www.trajectoryindia.com/cdn/shop/files/1A_98195e12-92bf-4c0f-b71a-bed4826756ec.png?v=1773496161&width=713',
      'https://www.trajectoryindia.com/cdn/shop/files/MAIN_5_0908bb9a-0690-40bf-b272-c7efaa0b4562.png?v=1774458239&width=533',
      'https://m.media-amazon.com/images/I/71knGbE9GrL._AC_UF350,350_QL80_.jpg'
    ];
  }
  if (/smart.?glass/i.test(name)) {
    return [
      'https://cdn.wccftech.com/wp-content/uploads/2025/09/VUZIX-Z1OO-INTERNAL-728x728.png',
      'https://m.media-amazon.com/images/I/61HMQcl9SHL._AC_UF894,1000_QL80_.jpg',
      'https://www.zdnet.com/a/img/resize/be4409741bd354797381b68b81d1b058ab3ab7e1/2025/05/21/5e697e38-e894-4a3a-92ba-68391463068e/dsc00263.jpg?auto=webp&fit=crop&height=675&width=1200'
    ];
  }
  if (/webcam|4k.?webcam|webcam.?4k/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFnGFa7XQNyeAqY_IN_bupYoAHG1DYVNCU3NcPhkhajkpOR40LFB22G4Fj&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg0BvP8g5s8-bk1H5hal9opKZusj0P8cwEfCYO5VjWUA&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTs1Te6dbd3Scm84ND1vWYeUiApn2aZoh2ya7WQhBxlRE9ocvm2dzc_IkWF&s=10'
    ];
  }
  if (/watch.?band/i.test(name)) {
    return [
      'https://cdn.shopify.com/s/files/1/2031/9599/files/There_sNothingYouCan_tDoBackFrender.webp?v=1717460181&width=400&height=400&crop=center',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm6W16-QbsTQ7RtIoGsxjILEpU4TSIebwPUqf05vzaOwpJT8MnlIIE7eY&s=10',
      'https://i.etsystatic.com/24344467/r/il/19e57f/5897691940/il_fullxfull.5897691940_oczj.jpg',
      'https://solacebands.com/cdn/shop/files/SOLACE_BANDS_1.png?v=1773261386&width=1200'
    ];
  }
  if (/whiteboard/i.test(name)) {
    return [
      'https://otcer.ph/wp-content/uploads/2019/11/Whiteboard-4x5-ft.jpg',
      'https://www.bigstationery.com.my/wp-content/uploads/SM-2-501x400.jpg',
      'https://media.defense.gov/2018/Jan/19/2001867618/2000/2000/0/170119-F-TM293-001.JPG'
    ];
  }
  if (/laptop.?sleeve/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8pkX2e3MPbMYRMHjBob0MkFcxcITElxp-I_oQfgDVQ7NuAvbxOOD8VtMc&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSEWDhNbd8XbpKcAQ0w_W_zfGRuw3-u_Xd_ikV0KncLYcEX7QIWKPkpc7v&s=10',
      'https://cdn11.bigcommerce.com/s-3in6htfj4d/images/stencil/1280x1280/products/12746/141493/129111-0-20260320092605__61681.1774425759.jpg?c=1',
      'https://m.media-amazon.com/images/I/81ZofHEZU2L._AC_UF350,350_QL80_.jpg'
    ];
  }
  if (/laptop.?stand/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRB0FIXj5uZ9sarYKemSFItC7ss5DtO1-Fe0WtdVSarcDVGEWLlDBQG5mr7&s=10',
      'https://static.webx.pk/files/19643/Images/ugreen-vertical-laptop-stand-price-in-pakistan-junaidtech-1-19643-2568685-310326095710556.webp',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPl3_QCbqoCXxjpWc_lpAEZpLdzRIZdwF-Z1O47uaVx9uYJov1ovWXGXWh&s=10'
    ];
  }
  if (/leather.?wallet/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlaavfAQtuHfMk__RsI9cH5Dq8Sn9S1FlQT9CR-S6d2w&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuBDs1y9d4mHIm6zz_gJxHnJ3EvU7RAH_jjbkLyeOJo3SNZbeVqI7L3Ro&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAUvF7ZfocU2GcTYT88hkhY_vZB_CVeU_NosYDwPmS73QgGgyTibjTDBUs&s=10'
    ];
  }
  if (/wrist.?brace/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNEIV3qNQTrJ5PvK8Yz3MDljadY6RYgrchB33VtwCrvV542qLrdezV4sw&s=10',
      'https://www.ezywrap.com/cdn/shop/products/1122-Ultimate-Wrist-Lacing-Orthosis-Image-3.jpg?v=1678211792',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaE_zJVTwdogddgE_ZZTdutULQh_d8r7fYG2s13_AvCxAxzJitL0l02Tw&s=10',
      'https://m.media-amazon.com/images/I/611gDz7bfpL._AC_SL1500_.jpg',
      'https://www.neo-g.com/cdn/shop/products/996-3_720x.jpg?v=1662381622'
    ];
  }
  if (/yoga.?mat/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCUBchrhOyxL8Q6zg21S3J5nBU-8bLAxdVeyXaSx_AQXbtaYaRfcuEAgms&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLKZ5lnktE-TTPdNKMnqtxgaWvvDKgRuw6qwJUfSE0APi2-_CPOIG4n8s&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT52AHWwwLeI5as7J4E5H3WEuQiY5ej6DhOfb8pqZoBZXWYnkILq6aMQVM&s=10'
    ];
  }
  if (/running.?shoe/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFJRtucBcJiSzzQl7Y94_KjLUfEYINfFbub7kb0kyl_Q&s=10',
      'https://www.running-point.co.uk/cdn/shop/files/0041701792900000_1.jpg?v=1774927031&width=1946',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw_tCM5oaVEF81ZvOpJsnLK0oAWw0bW9JrRUzzxxI6zQ&s'
    ];
  }
  if (/wireless.?charger/i.test(name)) {
    return [
      'https://img.drz.lazcdn.com/static/pk/p/a62dbf96ed665e43400874e30f23f191.jpg_720x720q80.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZEZzbgdqhczjaN0GyKOf64-4WQg9W-UGxuZoyVUKxSg&s',
      'https://allmytech.pk/wp-content/uploads/2025/05/infinix-magpower-power-bank-pakistan-priceoye-f7pog-500x500-1-300x300.webp'
    ];
  }
  if (/wireless.?earbud/i.test(name)) {
    return [
      'https://www.airox.pk/cdn/shop/files/Artboard1copy5.png?v=1776506121',
      'https://www.airox.pk/cdn/shop/files/rn-image_picker_lib_temp_0f0f3eb2-11ee-44f9-90fb-e1a57d7839e2.jpg?v=1776509093&width=892',
      'https://www.airox.pk/cdn/shop/files/WhatsAppImage2026-04-16at5.36.59PM.jpg?v=1776509093&width=1600'
    ];
  }
  if (/sunglass/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzNLOfo_tqou1QcX80t-bDY49YDp41RvsypW5oM0ih1Q&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQL4hOHwFdqkGrSRY9ylNx848HxIOV30yQJJbVSelArDYyq1h7Vz6ZG1HP0&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQv4pvB-QnknFhk2q2V59o_H18cRelgVo-FbzK9odjSiA&s=10'
    ];
  }
  if (/gaming.?headset/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdIoQU-UWkSpcX_LlZ7pI2uZSGGbY5kunzl0xpOrE9AVQz0hD_lDFTIngU&s=10',
      'https://fanletic.com/cdn/shop/products/6f621060-ae6f-4c0c-9586-7ff9d86d31fc_1200x1200.jpg?v=1705131668',
      'https://hassantech.pk/storage/2024/01/hyperx-cloud-alpha-wireless-headset-copy.jpg'
    ];
  }
  if (/gaming.?mouse/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvN1FP_UsyZgfXxQ0FLlTgmAQckcXXaBI0H4j8h9WTcA&s',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFpp0EcZr_ONkqxI3TVV0VfJjLwACbcfxw-7N2EYYXE2XlJFUBCPBJDIbj&s=10',
      'https://urx.co.in/cdn/shop/files/Black-2.jpg?v=1758221314&width=1200'
    ];
  }
  if (/monitor.?stand/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlF7Yz6na2Z76_l66gNj9sSoskKahszhIZeokts6RfrPWDlm6VbiK090w&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPRli4MpZFBP8G4GgbquM-MofJJCZSFYJYTM1a7P1TIBUHKJBNXMqdPqoj&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGp6j70WDCF62jgzIf0MCjM2uUKqT3790aLOysFWE_WuGI_2qRuBd0ovSI&s=10'
    ];
  }
  if (/smart.?ring/i.test(name)) {
    return [
      'https://shop.actxa.com/cdn/shop/files/8_b2b0a23a-0734-4a07-9f9c-d0afdf878800.png?v=1756455677',
      'https://online.challenger.sg/cdn/shop/files/actxa_csr_slv_1.jpg?v=1779681999',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9tKlFXb0JVaRM7ZNvn2urldj5KViZ98ezEtmypDpe8GAEeopYQC3f6Cg&s=10'
    ];
  }
  if (/smart.?watch/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVlRy63MyL-oxdmVBKjqUzq0FoPVhwkBi2QaCk2OOccrc3pUyc4ucXp5E&s=10',
      'https://i0.wp.com/static-01.daraz.pk/p/9df0b6f609ab79b426a746d03f4c2d26.jpg?fit=1200%2C1200&ssl=1',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSumFXq39lVi-D58prxIM-fGODV7ksRmVyX5WNzq3ntFGxnNmQa7RlswW4&s=10'
    ];
  }
  if (/phone.?case/i.test(name)) {
    return [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2HSNNvLfrVXqqckkkTCzVjat1fzDIq__ou-VNlR0VSncTMTPmkCxgFG17&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGD_T0TjMhStqLwcTMdsOnp9D2_xLzXZZlzBXV4O_NcNUaItxRlj5tLlE&s=10',
      'https://target.scene7.com/is/image/Target/GUEST_5ac136bc-f40d-4f50-84cc-59c770fc76e8'
    ];
  }
  if (/carry.?on.*luggage|cabin.*suitcase|arizona.*luggage/i.test(name)) {
    return [
      'https://baggagefactory.co.uk/cdn/shop/files/Untitled_design_96.jpg?v=1779352178',
      'https://baggagefactory.co.uk/cdn/shop/files/PC278SA4126.jpg?v=1755179285',
      'https://baggagefactory.co.uk/cdn/shop/files/PC278SA4125.jpg?v=1755179285'
    ];
  }
  if (/fitness.?band/i.test(name)) {
    return [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=600&fit=crop&q=85&auto=format',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPHyB-m-FVPXDkthQHiUi92w0TknXgR00m1AjkSO76dcQ_jJN7PATpIVOb&s=10',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn42VVcF0Nv7PL5ET94BCkh1kfj7ruvGMXJLxBzCwrrEOREodpS_SuIcY&s=10'
    ];
  }
  if (/mechanical.?keyboard/i.test(name)) {
    return [
      'https://arizone.com/cdn/shop/files/MK_20_Mechanical_Gaming_Keyboard.jpg?v=1725088513',
      'https://static.webx.pk/files/87161/Images/czone.com.pk-16-1540-18414-050625094801-87161-2461534-021025122535.webp',
      'https://static.webx.pk/files/82060/Images/ertretgrtd-82060-0-240526045539271.webp'
    ];
  }
  const cat = product.category || '';
  const search = name + ' ' + cat;
  const pool = PRODUCT_IMAGE_POOLS.find(p => p.match.test(search)) || PRODUCT_IMAGE_POOLS[PRODUCT_IMAGE_POOLS.length - 1];
  const seed = poolHash(name);
  const count = pool.photos.length;
  const urls = [];
  for (let i = 0; i < 5; i++) {
    urls.push(`${UNSPLASH_BASE}${pool.photos[(seed + i * 7) % count]}${UNSPLASH_PARAMS}`);
  }
  return urls;
};

const getProductMainImage = (product) => getProductImages(product)[0];

const isSvgImage = (s) => typeof s === 'string' && s.startsWith('data:image/svg');

let searchTimeout = null;
const wishlist = new Set(JSON.parse(localStorage.getItem('arizonaxWishlist') || '[]'));
const saveWishlist = () => localStorage.setItem('arizonaxWishlist', JSON.stringify(Array.from(wishlist)));
const renderWishlistCount = () => {
  const count = wishlist.size;
  document.querySelectorAll('.wishlist-count').forEach((el) => { el.textContent = count; });
};

const PROD_KEY = 'products';

const initProducts = () => {
  let stored;
  try {
    const raw = localStorage.getItem(PROD_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {}
  if (Array.isArray(stored) && stored.length > 0) {
    state.products = stored;
    console.log('Products loaded: ' + stored.length + ' items');
    return;
  }
  const fresh = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
  try { localStorage.setItem(PROD_KEY, JSON.stringify(fresh)); } catch {}
  state.products = fresh;
  console.log('Dummy products generated successfully');
};

const loadProductsFromAPI = async () => {
  try {
    const products = await apiRequest('products');
    if (Array.isArray(products) && products.length > 0) {
      state.products = products;
      try { localStorage.setItem(PROD_KEY, JSON.stringify(products)); } catch {}
      console.log('Products loaded from API:', products.length);
      return;
    }
    console.log('API returned no products; falling back to local data');
    initProducts();
  } catch (err) {
    console.warn('Failed to fetch products from API:', err.message || err);
    initProducts();
  }
};

const getRatingFor = (product) => Math.min(5, Math.max(1, product.rating || ((product.id || 1) % 5) + 1));

const renderProducts = (list) => {
  let safe = list;
  if (!Array.isArray(safe) || safe.length === 0) {
    if (Array.isArray(state.products) && state.products.length > 0) {
      safe = state.products;
    } else {
      safe = DEFAULT_PRODUCTS;
    }
  }
  const valid = safe.filter(p => p && p.name);
  if (valid.length === 0) {
    elements.productGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:3rem 0;">No products found.</p>';
    return;
  }
  elements.productGrid.innerHTML = valid.map((product) => {
    const rating = getRatingFor(product);
    const inStock = (product.stock || 0) > 0;
    const fallback = getProductMainImage(product);
    const imageSrc = (product.image && !isSvgImage(product.image)) ? product.image : fallback;
    const isWish = wishlist.has(String(product.id));
    const wishlistIcon = isWish ? '❤' : '♡';
    return `
    <article class="product-card" data-id="${product.id}" tabindex="0">
      <div class="card-media">
        <img src="${imageSrc}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}'" />
        <button class="wishlist-btn ${isWish ? 'active' : ''}" data-action="wishlist" data-product="${product.id}" aria-label="${isWish ? 'Remove from wishlist' : 'Add to wishlist'}" aria-pressed="${isWish}">${wishlistIcon}</button>
        ${product.badge ? `<span class="product-badge card-badge">${product.badge}</span>` : ''}
      </div>
      <div>
        <div class="product-meta-row">
          <span class="product-badge">${product.category || 'General'}</span>
          <span class="rating">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>
        </div>
        <h3>${product.name}</h3>
        <p class="muted small">${product.description ? product.description.slice(0, 100) + (product.description.length > 100 ? '…' : '') : ''}</p>
        <div class="product-meta-row" style="margin-top:8px;align-items:center;">
          <div>
            <div class="price">$${(product.price || 0).toFixed(2)}</div>
            <div class="stock">${inStock ? product.stock + ' in stock' : 'Out of stock'}</div>
          </div>
          <div style="text-align:right;">
            <button class="add-to-cart-btn" data-action="add" data-product="${product.id}" ${inStock ? '' : 'disabled'}>${inStock ? 'Add to Cart' : 'Sold out'}</button>
          </div>
        </div>
      </div>
    </article>`;
  }).join('');
};

const loadProducts = () => {
  const all = Array.isArray(state.products) ? state.products : [];
  let list = all;
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter(p => p && ((p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)));
  }
  if (state.category && state.category !== 'All') {
    list = list.filter(p => p && (p.category || '').trim().toLowerCase() === state.category.toLowerCase());
  }
  renderProducts(list);
};

const renderFeaturedProducts = () => {
  const source = (Array.isArray(state.products) && state.products.length > 0) ? state.products : DEFAULT_PRODUCTS;
  renderProducts(source.slice(0, 6));
  console.log('Featured products rendering successful');
};

const renderCart = () => {
  const count = CartManager.getCount();
  elements.cartCount.textContent = count;
  document.querySelectorAll('.cart-count').forEach(el => { el.textContent = count; });
  renderWishlistCount();
};

const renderOrders = () => {
  const orders = OrderManager.getOrders();
  elements.ordersList.innerHTML = orders.length
    ? orders.map(order => `
    <article class="order-card">
      <strong>Order #${order.orderId}</strong>
      <p>${new Date(order.date).toLocaleDateString()}</p>
      <p>Total: $${(order.total || 0).toFixed(2)}</p>
      <div>
        ${(order.items || []).map(item => `<p>${item.quantity}× ${item.name} — $${(item.price || 0).toFixed(2)}</p>`).join('')}
      </div>
    </article>`).join('')
    : '<p>No orders yet. Place your first order from the cart.</p>';
};

const openOrders = () => {
  renderOrders();
  elements.orderHistory.classList.remove('hidden');
};

const closeOrders = () => { elements.orderHistory.classList.add('hidden'); };

const on = (element, eventName, handler) => {
  if (element && typeof element.addEventListener === 'function') {
    element.addEventListener(eventName, handler);
  }
};

const wireEvents = () => {
  on(elements.hideOrdersButton, 'click', closeOrders);
  on(elements.shopNowButton, 'click', () => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }));
  on(elements.exploreButton, 'click', (e) => {
    const target = document.getElementById('products');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
  on(elements.viewOrdersButton, 'click', openOrders);

  on(elements.searchInput, 'input', (event) => {
    state.search = event.target.value;
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => loadProducts(), 220);
  });

  if (elements.filterBar) {
    elements.filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-btn');
      if (!btn) return;
      elements.filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.category = btn.dataset.filter;
      loadProducts();
    });
  }

  on(elements.productGrid, 'click', (event) => {
    const button = event.target.closest('button');
    const card = event.target.closest('.product-card');
    if (!button && card) {
      const pid = card.dataset.id;
      if (pid) window.location.assign('product.html?id=' + pid);
      return;
    }
    if (!button) return;
    const action = button.dataset.action;
    const productId = button.dataset.product;
    if (!action || !productId) return;
    if (action === 'add') {
      const product = state.products.find(p => String(p.id) === productId);
      if (product) {
        const addToCart = { ...product };
        if (isSvgImage(addToCart.image)) {
          addToCart.image = getProductMainImage(addToCart);
        }
        CartManager.addItem(addToCart);
        renderCart();
        showMessage('Product added to cart');
      }
    }
    if (action === 'wishlist') {
      const key = String(productId);
      if (wishlist.has(key)) { wishlist.delete(key); button.classList.remove('active'); button.textContent = '♡'; button.setAttribute('aria-pressed', 'false'); showMessage('Removed from wishlist'); }
      else { wishlist.add(key); button.classList.add('active'); button.textContent = '❤'; button.setAttribute('aria-pressed', 'true'); showMessage('Added to wishlist'); }
      saveWishlist();
      renderWishlistCount();
    }
  });

  // Mobile hamburger menu
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  const mobileNavClose = document.getElementById('mobileNavClose');

  const openMobileNav = () => {
    if (!mobileNav || !mobileNavOverlay) return;
    mobileNav.classList.add('is-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    mobileNavOverlay.classList.add('is-open');
    if (hamburgerBtn) { hamburgerBtn.classList.add('is-active'); hamburgerBtn.setAttribute('aria-expanded', 'true'); }
    document.body.style.overflow = 'hidden';
  };

  const closeMobileNav = () => {
    if (!mobileNav || !mobileNavOverlay) return;
    mobileNav.classList.remove('is-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNavOverlay.classList.remove('is-open');
    if (hamburgerBtn) { hamburgerBtn.classList.remove('is-active'); hamburgerBtn.setAttribute('aria-expanded', 'false'); }
    document.body.style.overflow = '';
  };

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      if (mobileNav && mobileNav.classList.contains('is-open')) closeMobileNav();
      else openMobileNav();
    });
  }
  if (mobileNavClose) mobileNavClose.addEventListener('click', closeMobileNav);
  if (mobileNavOverlay) mobileNavOverlay.addEventListener('click', closeMobileNav);
  if (mobileNav) {
    mobileNav.querySelectorAll('.nav-button').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  on(elements.wishlistNavButton, 'click', () => { window.location.assign('wishlist.html'); });

  const contactForm = document.getElementById('contactForm');
  const contactSubmitBtn = document.getElementById('contactSubmitBtn');
  const contactToast = document.getElementById('contactSuccessToast');
  if (contactForm && contactSubmitBtn && contactToast) {
    let contactTimer = null;
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (contactSubmitBtn.disabled) return;
      contactSubmitBtn.disabled = true;
      contactSubmitBtn.textContent = 'Sending...';
      contactToast.classList.remove('hidden', 'fade-out');
      contactForm.reset();
      clearTimeout(contactTimer);
      contactTimer = setTimeout(() => {
        contactToast.classList.add('fade-out');
        setTimeout(() => {
          contactToast.classList.add('hidden');
          contactToast.classList.remove('fade-out');
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.textContent = 'Send Message';
        }, 350);
      }, 6000);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeOrders(); closeMobileNav(); }
  });
};

const initHeroSlider = () => {
  const slider = document.querySelector('.hero-slider');
  if (!slider) return;

  const imageUrls = Array.from(slider.querySelectorAll('.hero-slider-img')).map(img => img.getAttribute('src'));
  const images = slider.querySelectorAll('.hero-slider-img');
  const dotsContainer = slider.querySelector('.hero-dots');
  let currentIndex = 0;
  let hoverTimer = null;
  let isHovering = false;
  let autoTimer = null;
  let isMobile = window.innerWidth <= 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const transitionDelay = prefersReducedMotion ? 0 : 600;
  const hoverInterval = 2500;

  const preloadImages = (urls) => {
    urls.forEach(url => {
      const img = new Image();
      img.src = url;
    });
  };

  const showImage = (index) => {
    images.forEach((img, i) => {
      img.classList.toggle('active', i === index);
    });
    dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
    currentIndex = index;
  };

  const nextImage = () => showImage((currentIndex + 1) % images.length);

  const startAutoSlide = () => {
    stopAutoSlide();
    autoTimer = setInterval(nextImage, 3000);
  };

  const stopAutoSlide = () => {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  };

  const startHoverLoop = () => {
    stopHoverLoop();
    const startIndex = 1;
    showImage(startIndex);
    hoverTimer = setInterval(() => {
      if (isHovering) nextImage();
    }, hoverInterval);
  };

  const stopHoverLoop = () => {
    if (hoverTimer) { clearInterval(hoverTimer); hoverTimer = null; }
  };

  const handleMouseEnter = () => {
    isHovering = true;
    startHoverLoop();
  };

  const handleMouseLeave = () => {
    isHovering = false;
    stopHoverLoop();
    showImage(0);
  };

  const handleDotClick = (e) => {
    const dot = e.target.closest('.dot');
    if (!dot) return;
    showImage(parseInt(dot.dataset.index));
    startAutoSlide();
  };

  let touchStartX = 0;
  let touchEndX = 0;

  const handleTouchStart = (e) => {
    touchStartX = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextImage();
      } else {
        showImage((currentIndex - 1 + images.length) % images.length);
      }
      startAutoSlide();
    }
  };

  preloadImages(imageUrls);

  if (isMobile) {
    slider.addEventListener('touchstart', handleTouchStart, { passive: true });
    slider.addEventListener('touchend', handleTouchEnd, { passive: true });
    dotsContainer.addEventListener('click', handleDotClick);
    startAutoSlide();
  } else {
    slider.addEventListener('mouseenter', handleMouseEnter);
    slider.addEventListener('mouseleave', handleMouseLeave);
  }

  window.addEventListener('resize', () => {
    const now = window.innerWidth <= 768;
    if (now !== isMobile) {
      isMobile = now;
      stopAutoSlide();
      stopHoverLoop();
      showImage(0);
      if (isMobile) {
        slider.removeEventListener('mouseenter', handleMouseEnter);
        slider.removeEventListener('mouseleave', handleMouseLeave);
        slider.addEventListener('touchstart', handleTouchStart, { passive: true });
        slider.addEventListener('touchend', handleTouchEnd, { passive: true });
        dotsContainer.addEventListener('click', handleDotClick);
        startAutoSlide();
      } else {
        slider.removeEventListener('touchstart', handleTouchStart);
        slider.removeEventListener('touchend', handleTouchEnd);
        dotsContainer.removeEventListener('click', handleDotClick);
        slider.addEventListener('mouseenter', handleMouseEnter);
        slider.addEventListener('mouseleave', handleMouseLeave);
      }
    }
  });
};

const initScrollReveal = () => {
  const isInViewport = (el) => {
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight - 60 && r.bottom > 0;
  };

  document.querySelectorAll('.about-section, .contact-section').forEach(section => {
    if (isInViewport(section) || window.location.hash === '#' + section.id) {
      section.classList.add('visible');
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.about-section, .contact-section').forEach(section => {
    if (!section.classList.contains('visible')) observer.observe(section);
  });

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        statObserver.unobserve(entry.target);
        const numbers = entry.target.querySelectorAll('.stat-number');
        numbers.forEach(num => {
          const target = parseInt(num.dataset.count) || 0;
          const duration = 2000;
          const startTime = performance.now();
          const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            num.textContent = Math.floor(progress * target);
            if (progress < 1) requestAnimationFrame(update);
          };
          requestAnimationFrame(update);
        });
      }
    });
  }, { threshold: 0.3 });

  const aboutSection = document.querySelector('.about-section');
  if (aboutSection && !aboutSection.classList.contains('visible')) statObserver.observe(aboutSection);
};

const init = async () => {
  wireEvents();
  initHeroSlider();
  initScrollReveal();
  await loadProductsFromAPI();
  loadProducts();
  renderCart();
  renderWishlistCount();
  if (state.token) fetchProfile();
  else updateAuthDisplay();
};

init();
