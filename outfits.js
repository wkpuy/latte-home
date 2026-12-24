export const OUTFITS=[
 ['wonder','เอี๊ยมน้ำตาล Always Wonder'],['hawaii','เสื้อดอกฮาวาย'],['moon','ชุดนอนลายเมฆ'],['christmas','ชุดคริสต์มาส'],
 ['sage','เอี๊ยมใบชา'],['rose','เอี๊ยมชมพู'],['denim','เอี๊ยมยีนส์'],['cream','เอี๊ยมครีม'],
 ['picnic','เดรสเดซี่'],['apron','เดรสสก็อต · ผ้ากันเปื้อน'],['sailor','ชุดกะลาสี'],['cardigan','คาร์ดิแกน · กระโปรงจีบ'],
 ['hoodie','เสื้อฮู้ด · กางเกงวอร์ม'],['sporty','ชุดวอร์มออกกำลังกาย'],['plaid','เชิ้ตสก็อต · ยีนส์'],['overcoat','เสื้อโค้ตคาเมล'],['ballet','ชุดบัลเลต์'],['thai','ชุดไทยสไบ'],
 ['tee','เสื้อยืดครีม · ขาสั้นฟ้า'],['pajamas','ชุดนอนม่วง · ลายน้องหมี'],['raincoat','เสื้อกันฝนฮูดเหลือง'],['sweater','เสื้อกันหนาวชมพู · ขายาว'],['tank','เสื้อกล้ามมินต์ · ขาสั้น'],['skinny','เสื้อยืดลายทาง · ขาเดฟยาว'],['swim','ทูพีชพีช · ลายดอกไม้'],['none','ไม่ใส่ชุด']
];
// What she puts on besides her clothes: one thing in each place, any of them with anything she wears.
export const SLOTS={
 hat:{name:'หมวก',icon:'👒',items:[['cap','หมวกแก๊ปฟ้า'],['sage','หมวกใบชา'],['rose','หมวกชมพู'],['beret','หมวกเบเรต์'],['straw','หมวกสาน'],['beanie','หมวกไหมพรม'],['flowers','มงกุฎดอกไม้'],['topbow','โบใหญ่กลางหัว']]},
 ears:{name:'หู',icon:'🎀',items:[['pink','โบชมพู'],['dots','โบแดงลายจุด'],['mint','โบมินต์'],['navy','โบกรมท่า'],['daisies','ดอกเดซี่'],['stars','กิ๊บดาว']]},
 neck:{name:'คอ',icon:'🧣',items:[['scarf','ผ้าพันคอไหมพรม'],['checked','ผ้าพันคอลายสก็อต'],['bandana','ผ้าผูกคอสามเหลี่ยม'],['bowtie','โบหูกระต่าย'],['pearls','สร้อยมุก'],['heart','สร้อยจี้หัวใจ'],['bell','ริบบิ้นกระดิ่ง']]},
 face:{name:'แว่น',icon:'👓',items:[['round','แว่นกลมทอง'],['study','แว่นอ่านหนังสือ'],['sun','แว่นกันแดด'],['hearts','แว่นหัวใจ']]},
 bag:{name:'กระเป๋า',icon:'👜',items:[['satchel','กระเป๋าสะพายหนัง'],['berry','กระเป๋าสตรอว์เบอร์รี'],['backpack','เป้ใบเล็ก']]}
};
export const wearable=(slot,id)=>!!SLOTS[slot]?.items.some(([i])=>i===id);
// One sheet of small pictures, all of the clothes and then all of the rest (made in studio.html by scripts/dress-pictures.mjs).
export const SHEET={cols:8};
export const PICTURES=[...OUTFITS.map(([id])=>id),...Object.entries(SLOTS).flatMap(([slot,{items}])=>items.map(([id])=>slot+':'+id))];
