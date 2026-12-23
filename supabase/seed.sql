-- Sample catalogue. Safe to run more than once.
insert into public.products (id, name, slug, description, category, base_price, images) values
('11111111-1111-1111-1111-111111111111', 'Air Veil Lip Mousse', 'air-veil-lip-mousse',
 'A weightless lip mousse with Vitamin E and Shea Butter. Soft, comfortable colour made with Indian skin tones in mind.',
 'makeup', 799, array['/images/shade-petal-grace.jpg','/images/shade-velvet-dune-swatch.jpg','/images/shade-rose-reverie-swatch.jpg','/images/angled-tubes.jpg'])
on conflict (id) do nothing;

insert into public.product_variants (product_id, shade_name, shade_hex, sku, price, stock_quantity, image_url, swatch_image_url, position) values
('11111111-1111-1111-1111-111111111111','Petal Grace','#c07a70','AVLM-PG',799,25,'/images/shade-petal-grace.jpg','/images/shade-petal-grace-swatch.jpg',1),
('11111111-1111-1111-1111-111111111111','Velvet Dune','#b0553f','AVLM-VD',799,18,'/images/shade-velvet-dune.jpg','/images/shade-velvet-dune-swatch.jpg',2),
('11111111-1111-1111-1111-111111111111','Rose Reverie','#a92a4c','AVLM-RR',799,12,'/images/shade-rose-reverie-swatch.jpg','/images/shade-rose-reverie-swatch.jpg',3),
('11111111-1111-1111-1111-111111111111','Ember Blaze','#9c3218','AVLM-EB',799,1,'/images/shade-ember-blaze.jpg',null,4),
('11111111-1111-1111-1111-111111111111','Cocoa Silk','#8a4a3a','AVLM-CS',799,9,'/images/shade-velvet-dune.jpg',null,5),
('11111111-1111-1111-1111-111111111111','Mauve Muse','#a8656f','AVLM-MM',799,0,'/images/shade-petal-grace.jpg',null,6)
on conflict (sku) do nothing;
