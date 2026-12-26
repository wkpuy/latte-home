import {feel,feeling,LASTS} from './daily-life-state.js?v=look42';
import {weatherFor} from './weather-state.js?v=look42';
import {practised} from './growth-state.js?v=look42';
import {UNHAPPY} from './face-state.js?v=look42';
import {FILMS} from './cinema-state.js?v=look42';
// Where her feelings come from: what she has just done, how it went, and what kind of day it is.
// Nobody picks one for her. Each line: how often (against the others), the feeling, and why.
// A line without a feeling is an ordinary time, and those are the most common.
const PLENTY=8,STEADY=90;
const AFTER={
 'pet-love':[[3],[3,'love','กอดน้องหมาแล้วหายเหนื่อยเลย'],[2,'laugh','น้องหมาเลียหน้า จั๊กจี้!']],
 'pet-ball':[[3],[3,'happy','น้องหมาวิ่งเก่งขึ้นทุกวัน'],[2,'laugh','น้องหมาวิ่งเลยลูกบอลไปไกล']],
 'pet-home':[[1,'love','มีเพื่อนตัวเล็กมาอยู่ด้วยแล้ว']],
 'pet-bye':[[1,'crying','คิดถึงจัง ขอบคุณที่เป็นเพื่อนกันนะ']],
 'hobby-read':[[4],[2,'fascinated','เรื่องในหนังสือกำลังสนุก วางไม่ลงเลย'],[2,'laugh','อ่านเจอตอนตลก ขำจนท้องแข็ง'],[1,'sad','ตอนจบเศร้ากว่าที่คิดไว้'],[.4,'crying','ตัวเอกในเรื่องต้องบอกลากัน น้ำตาไหลเลย']],
 'hobby-draw':[[4],[2,'happy','รูปที่วาดวันนี้ออกมาสวย'],[1.5,'regret','วาดหูเบี้ยวไปข้างหนึ่ง',s=>practised(s,'draw')<PLENTY],[1,'laugh','วาดไมโลออกมาเหมือนมันฝรั่ง']],
 'hobby-listen':[[4],[2,'happy','เพลงนี้ฟังแล้วอารมณ์ดี'],[1,'sad','เพลงนี้ทำให้คิดถึงเพื่อน',s=>s.social<65]],
 'hobby-watchrain':[[4],[1.5,'sad','ฝนตกแล้วใจหวิว ๆ คิดถึงเพื่อน',s=>s.social<70],[1.5,'sleepy','เสียงฝนกล่อมจนง่วง']],
 'hobby-toy':[[3],[2,'laugh','เล่นกับตุ๊กตาแล้วขำอยู่คนเดียว'],[2,'love','กอดตุ๊กตาแล้วอุ่นใจ']],
 'hobby-feedfish':[[3],[2,'laugh','ปลาแย่งกันกินจนน้ำกระเด็น'],[1,'fascinated','ปลาว่ายมาใกล้จนเห็นเกล็ดเลย']],
 aquarium:[[4],[1.5,'fascinated','ปลาว่ายวนไปมา ดูเพลินจนลืมเวลา'],[1,'happy','น้องปลาว่ายมาทักด้วย']],
 'hobby-stargaze':[[3],[2,'fascinated','เห็นดาวตกพอดีเลย'],[1,'sleepy','นอนดูดาวเพลินจนง่วง'],[.7,'sad','ดาวเยอะ แต่คืนนี้ดูอยู่คนเดียว',s=>s.social<55]],
 'festive-tree':[[1],[3,'fascinated','ไฟกะพริบวิบวับ ดูเพลินเลย'],[1.5,'love','บ้านเราอบอุ่นจัง']],
 'festive-gift':[[1,'love','ได้ของขวัญที่อยากได้พอดีเลย'],[1,'laugh','ดีใจจนหูตั้งเลย']],
 'festive-sparkler':[[1,'happy','ไฟเย็นสวยมาก ขออีกอันได้ไหม'],[1,'fascinated','พลุดอกเมื่อกี้ใหญ่มากเลย']],
 'festive-birthday':[[2,'love','ดีใจที่ทุกคนมาหา'],[1,'happy','ขอพรไปแล้วนะ แต่บอกไม่ได้ เดี๋ยวไม่จริง'],[1,'laugh','เป่าทีเดียวดับหมดเลย เก่งไหม']],
 'festive-splash':[[2,'laugh','เปียกหมดทั้งตัว แต่สนุกมาก'],[1,'happy','เย็นชื่นใจ']],
 swim:[[2],[3,'happy','น้ำเย็นสบาย ว่ายแล้วสดชื่นสุด ๆ'],[1.5,'laugh','น้ำเข้าจมูก จั๊กจี้จนขำ'],[1,'sleepy','ลอยน้ำเพลินจนง่วงเลย'],[.4,'angry','น้ำเข้าหู ยังไม่ออกเลย']],
 'music-drums':[[1],[3,'happy','ตีกลองดัง ๆ แล้วโล่งไปทั้งตัว'],[1.5,'laugh','หูยังวิ้ง ๆ อยู่เลย']],
 'music-guitar':[[1.5],[2.5,'happy','เพลงเมื่อกี้ยังติดอยู่ในหัวเลย'],[1.5,'fascinated','สายกีตาร์สั่นแล้วมีเสียงได้ยังไงนะ']],
 'music-violin':[[1.5],[2.5,'love','เสียงไวโอลินเพราะจนขนลุก'],[1.5,'happy','คันชักลื่นขึ้นเยอะเลย']],
 'music-piano':[[1.5],[2.5,'love','อยากเล่นเปียโนให้พี่ฟังจัง'],[1.5,'happy','นิ้วเริ่มจำทางได้เองแล้ว']],
 'music-sing':[[1.5],[2.5,'happy','ครูโน้ตชมว่าเสียงใส'],[1.5,'shy','ร้องต่อหน้าครู เขินเหมือนกันนะ']],
 'karaoke-sing':[[.6],[3,'happy','ร้องเพลงสุดเสียงแล้วสบายใจ'],[2,'laugh','เมื่อกี้หนูเต้นไปด้วยได้ยังไงเนี่ย'],[1.2,'love','คะแนนเยอะเลย พี่ภูมิใจไหม']],
 'ski-ski':[[1],[3,'happy','ผ่านธงแล้วก็กระโดดด้วย พี่เห็นไหม'],[2,'laugh','เบรกแล้วหิมะกระจายเลย ฮ่า ๆ']],
 'ski-board':[[1],[3,'happy','หนูทรงตัวเก่งขึ้นแล้วนะ'],[1.5,'laugh','เกือบล้มแน่ะ แต่ไม่ล้ม!']],
 'ski-mobile':[[1],[3,'happy','ลมเย็นจนหูหนูปลิวเลย']],
 'ski-tray':[[1],[3,'laugh','ถาดลื่นมาก อยากเล่นอีก!']],
 'ski-tube':[[1],[2.5,'laugh','โลกยังหมุนอยู่เลย ฮ่า ๆ']],
 'ski-gondola':[[1],[3,'fascinated','จากข้างบนเห็นบ้านหลังเล็กนิดเดียว'],[1.5,'love','คราวหน้าพี่มานั่งด้วยกันนะ']],
 'ski-snowman':[[1],[3,'happy','ตุ๊กตาหิมะตัวนี้ตั้งชื่อว่าอะไรดี']],
 'ski-angel':[[1],[2.5,'happy','นางฟ้าหิมะตัวนี้หูยาวนิดนึง']],
 'ski-warm':[[2],[2,'happy','ผิงไฟแล้วตัวฟูเลย'],[1.5,'sleepy','เสียงไฟแตกเบา ๆ ชวนง่วงจัง']],
 'ski-eat':[[1],[3,'happy','โกโก้หมีขาวหวานกำลังดีเลย']],
 'ski-sleep':[[1],[2.5,'happy','ตื่นมาเห็นหิมะเต็มหน้าต่างเลย']],
 'ski-kit':[[1],[3,'happy','ชุดนี้อุ่นมาก หนูชอบสุด ๆ']],
 'bbq-eat':[[1],[3,'love','ปิ้งกินด้วยกันอร่อยกว่ากินคนเดียวตั้งเยอะ'],[1.5,'laugh','ข้าวโพดติดฟันหนูด้วย']],
 'fruit-eat':[[1],[2,'happy','ผลไม้ที่เก็บเองหวานกว่าเสมอ']],
 'mart-eat':[[1],[2.5,'happy','ร้านนี้เปิดรอหนูตลอดเลยเนอะ']],
 'mart-shop':[[1],[2,'happy','ตะกร้าหนักแต่หนูถือเองได้']],
 'spa-pilates':[[1],[2.5,'happy','หนูตัวยาวขึ้นนิดนึงไหม']],
 'spa-massage':[[1],[3,'love','ป้าอิ่มมือวิเศษจริง ๆ']],
 'spa-sauna':[[1],[2.5,'happy','แก้มหนูแดงเป็นลูกท้อเลย']],
 'spa-ice':[[1],[3,'laugh','หนูนับถึงสิบได้ด้วยนะพี่!'],[1.5,'happy','หนาวจนหูสั่น แต่สดชื่นมาก']],
 'orchard-orange':[[1],[3,'happy','ส้มที่เก็บเองอร่อยกว่าทุกลูกเลย'],[1.5,'laugh','กิ่งส้มจั๊กจี้หูหนูด้วย']],
 'orchard-rambutan':[[1],[3,'happy','เงาะขนปุยเหมือนหนูเลยเนอะ']],
 'orchard-mango':[[1],[3,'happy','หนูสอยแม่นขึ้นทุกลูกเลยนะ']],
 'orchard-durian':[[1],[3,'love','ทุเรียนลุงชื่นหวานมันที่สุด'],[1.5,'laugh','ตอนหล่นตุ้บ หนูตกใจนิดนึง']],
 'orchard-fall':[[1],[3,'happy','เท้าเย็นจนถึงหูเลย'],[2,'fascinated','เสียงน้ำตกฟังแล้วเพลินจัง']],
 'orchard-feed':[[1],[2.5,'laugh','ลิ้นแม่วัวสากมาก!']],
 'orchard-milk':[[1],[3,'happy','หนูรีดนมเป็นแล้วนะพี่!']],
 'orchard-pigs':[[1],[3,'laugh','แม่หมูหลับไปเลยตอนหนูเกาพุง'],[1.5,'love','ลูกหมูจมูกนุ่มมาก']],
 'orchard-hens':[[1],[2.5,'laugh','ไก่วิ่งตามหนูเป็นแถวเลย']],
 'orchard-eggs':[[1],[2.5,'happy','ไข่ยังอุ่น ๆ อยู่เลย']],
 'orchard-treat':[[1],[3,'love','ไอศกรีมนมสดละลายในปากเลย']],
 'orchard-eat':[[1],[3,'happy','กับข้าวป้าละมัยอิ่มใจจริง ๆ']],
 'orchard-photo':[[1],[2.5,'happy','รูปนี้มีส้มด้วย น่ารัก']],
 'camp-pitch':[[1],[3,'happy','เต็นท์ของหนูไม่เอียงด้วยนะ ดูสิ'],[1.5,'laugh','ตอกสมอบกเกือบโดนนิ้วตัวเอง ฮ่า ๆ']],
 'camp-fire':[[1],[3,'happy','มาร์ชเมลโลว์ยืดเป็นเส้นเลย'],[2,'love','นั่งผิงไฟแบบนี้ อยากให้พี่มานั่งข้าง ๆ']],
 'camp-stars':[[1],[3,'fascinated','ดาวเยอะจนนับไม่ไหวเลย'],[2,'love','หนูขอพรให้พี่ด้วยนะ แต่บอกไม่ได้']],
 'camp-scope':[[1],[2.5,'fascinated','ของไกล ๆ ดูใกล้นิดเดียวเอง']],
 'camp-sleep':[[1],[2.5,'happy','ตื่นมาได้ยินเสียงนกก่อนเลย'],[1.5,'sleepy','ถุงนอนอุ่นจนไม่อยากลุก']],
 'camp-rest':[[2],[2,'sleepy','ในเต็นท์อุ่นกำลังดีเลย']],
 'camp-mist':[[1],[3,'fascinated','หมอกนุ่มเหมือนปุยนุ่นเลย'],[2,'love','เช้านี้อยากให้พี่เห็นด้วยกันจัง']],
 'camp-view':[[1],[2.5,'fascinated','ภูเขาซ้อนกันเป็นชั้น ๆ เลย'],[1.5,'happy','อากาศบนดอยสดชื่นจัง']],
 'camp-photo':[[1],[2.5,'happy','รูปนี้ต้องใส่อัลบั้มเลย']],
 'camp-hammock':[[2],[2,'happy','แกว่งเปลเพลินจนลืมเวลา'],[1.5,'sleepy','ลมเย็น ๆ ชวนหลับจัง']],
 'camp-eat':[[1],[3,'happy','กับข้าวลุงดอยอร่อยมาก อุ่นท้องเลย']],
 'camp-flowers':[[1],[2.5,'happy','ดอกคอสมอสสูงเกือบถึงหูหนูแน่ะ']],
 'fair-snack':[[1],[3,'happy','เดินกินไปดูไฟไป มีความสุขจัง'],[1.5,'laugh','เลอะจมูกอีกแล้ว ฮ่า ๆ']],
 'fair-noodle':[[1],[3,'happy','นั่งกินริมถนนนี่อร่อยกว่าที่บ้านอีก'],[1.5,'love','คราวหน้ามากินด้วยกันนะ']],
 'fair-wheel':[[1],[3,'fascinated','ข้างบนลมเย็น เห็นไฟเหมือนดาวอยู่ข้างล่าง'],[2,'love','อยากให้พี่ขึ้นมานั่งข้าง ๆ หนูจัง']],
 'fair-carousel':[[1],[3,'happy','ม้าของหนูชื่อสายรุ้ง ตั้งเองเมื่อกี้เลย'],[1.5,'laugh','หมุนจนมึนนิด ๆ แต่สนุก!']],
 'fair-bumper':[[1],[3,'laugh','ชนกันทีนึงหูกระดกเลย!'],[1.5,'happy','หนูขับเก่งแล้วนะ เห็นไหม']],
 'fair-darts':[[1],[2.5,'happy','เสียงลูกโป่งแตกตกใจทุกทีเลย']],
 'fair-shoot':[[1],[3,'love','ตุ๊กตาตัวนี้หนูยิงได้เองเลยนะ']],
 'fair-ducks':[[1],[2.5,'happy','เป็ดลอยหนีเก่งมากเลย']],
 'fair-krathong':[[2,'love','ขอพรให้พี่แข็งแรง แล้วก็อยู่ด้วยกันนาน ๆ'],[1,'fascinated','แสงเทียนบนน้ำสวยเหมือนดาวเลย']],
 'fair-pond':[[1],[2,'happy','ปลาตัวส้มจำหนูได้แล้วมั้ง']],
 'fair-moon':[[1],[2.5,'happy','รูปต้องออกมาสวยแน่ ๆ']],
 'fair-lights':[[2],[2,'fascinated','ไฟสวยจนลืมเวลาเลย']],
 'sea-swim':[[1],[3,'happy','น้ำทะเลเย็น คลื่นพาลอยขึ้นลอยลง'],[2,'laugh','โดนคลื่นซัดหน้า เค็มปี๋เลย']],
 'sea-castle':[[1],[3,'happy','ปราสาททรายของหนูมีธงด้วยนะ'],[1.5,'fascinated','ปั้นไปปั้นมา ลืมเวลาเลย']],
 'sea-shell':[[2],[2,'fascinated','เปลือกหอยแต่ละอันลายไม่เหมือนกันเลย']],
 'sea-kite':[[1],[3,'laugh','ว่าวเกือบพาหนูลอยไปด้วย'],[1.5,'happy','ลมทะเลเย็นดีจัง']],
 'sea-lie':[[2],[2,'sleepy','เสียงคลื่นกล่อมจนตาจะปิด'],[1.5,'happy','ลมทะเลพัดเย็นสบาย']],
 'sea-sit':[[1],[2.5,'fascinated','ทะเลกว้างจัง มองไม่เห็นอีกฝั่งเลย'],[1.5,'love','อยากให้พี่มานั่งด้วยกันตรงนี้']],
 'sea-crab':[[1],[3,'laugh','ปูวิ่งข้างได้ไวขนาดนั้น ขำเลย']],
 ride:[[2],[2,'happy','นั่งรถเล่นแล้วลมเย็นสบาย'],[1.5,'fascinated','มองจากในรถแล้วหมู่บ้านเราสวยจัง']],
 'park-tennis':[[2],[3,'happy','ตีเทนนิสเหงื่อท่วม แต่สนุกมาก'],[1.5,'laugh','เหวี่ยงไม้แรงจนหมุนไปรอบหนึ่ง ขำเลย']],
 'park-badminton':[[2],[3,'happy','ตีโต้กันได้หลายทีเลยวันนี้'],[1.5,'laugh','ลูกแบดตกใส่หัวตัวเอง ขำไม่หยุด']],
 'park-football':[[1],[3,'happy','เตะบอลกับเพื่อนบ้านครบทีม สนุกที่สุด'],[1.5,'laugh','ลุงดอนพุ่งรับลูกแล้วกลิ้งไปเลย ขำมาก'],[1,'love','มีเพื่อนบ้านดี ๆ แบบนี้ดีจัง']],
 'park-running':[[3],[2,'happy','วิ่งเสร็จแล้วตัวเบาเลย']],
 'park-bench':[[4],[1.5,'happy','ลมพัดเย็น นั่งเพลินเลย'],[1,'sleepy','ลมเย็นจนตาจะปิด']],
 'hobby-sunbathe':[[3],[2,'happy','แดดอุ่นกำลังดี'],[1.5,'sleepy','แดดอุ่นจนตาจะปิด']],
 'mishap-drop':[[3,'regret','ทำอาหารหล่นหมดเลย เสียดายจัง'],[1.5,'crying','จานใบโปรดแตกไปแล้ว'],[1,'angry','ซุ่มซ่ามอีกแล้วเรา']],
 'mishap-plate':[[3,'regret','จานลื่นหลุดมือ แตกไปหนึ่งใบ'],[1,'laugh','มือลื่นเป็นปลาเลย ขำตัวเอง']],
 'clean-shards':[[2],[2,'happy','เก็บเศษจานหมดแล้ว โล่งใจ']],
 'clean-pee':[[2],[1,'happy','เช็ดเรียบร้อย ไม่โกรธน้องหมาหรอก']],
 'clean-food':[[2],[2,'happy','พื้นเงาเหมือนเดิมแล้ว']],
 'clean-paws':[[2],[2,'laugh','เท้าตัวเองทั้งนั้นเลย ขำ']],
 'clean-water':[[2],[2,'happy','พื้นแห้งแล้ว ไม่ลื่นแล้ว']],
 'scrub-shower':[[1],[2,'happy','กระเบื้องวาวเลย ชื่นใจ'],[1,'laugh','ฟองเต็มจมูกเลย']],
 'scrub-toilet':[[2],[2,'happy','ห้องน้ำหอมสะอาดทั้งห้องแล้ว']],
 'chore-vacuum':[[4],[2,'happy','พื้นไม่มีฝุ่นเลย นอนกลิ้งได้'],[.6,'laugh','เครื่องดูดฝุ่นดูดหูเข้าไปนิดหนึ่ง']],
 'chore-mop':[[4],[2,'happy','บ้านหอมสะอาดไปทั้งห้อง']],
 'chore-sweep':[[4],[2,'happy','บ้านสะอาดแล้ว สบายตา'],[.8,'angry','เพิ่งกวาดไปเอง ฝุ่นมาอีกแล้ว']],
 'hobby-tidy':[[4],[1,'happy','ของเข้าที่หมดแล้ว'],[.6,'angry','หาของไม่เจอ ทั้งที่เพิ่งวางเมื่อกี้']],
 'home-laundry':[[4],[1,'happy','ผ้าหอมฟุ้งเลย']],
 'home-mail':[[2],[3,'love','เพื่อนส่งจดหมายมาหา'],[1,'laugh','ในจดหมายมีรูปวาดตลก ๆ ด้วย']],
 'home-brush':[[2],[3,'happy','ขนนุ่มฟู สบายตัวจัง'],[.5,'angry','ขนพันกันเป็นปม ดึงแล้วเจ็บ']],
 'home-blowdry':[[1],[3,'happy','ขนแห้งฟูเหมือนปุยเมฆ'],[1.5,'laugh','ลมเป่าหูปลิว จั๊กจี้มาก']],
 'eat-out':[[1],[3,'happy','ได้กินข้าวนอกบ้าน หรูมาก'],[2,'love','เชฟมูสส์ทำอร่อยที่สุด']],
 'eat-icecream':[[1],[3,'happy','ไอศกรีมเย็นชื่นใจ'],[1,'laugh','ไอศกรีมเลอะจมูก']],
 'eat-burger':[[1],[3,'happy','เบอร์เกอร์ชิ้นใหญ่มาก'],[1,'greed','อยากได้มันฝรั่งทอดอีกถุง']],
 'eat-grill':[[1],[3,'happy','ปิ้งย่างร้อน ๆ หอมมาก'],[1,'sleepy','อิ่มจนง่วงเลย']],
 'eat-shabu':[[1],[3,'happy','ซุปร้อน ๆ อุ่นท้องดีจัง'],[1,'love','กินชาบูด้วยกันอบอุ่นใจ']],
 'put-away':[[1],[3,'happy','ได้ของใหม่แล้ว อยากใส่ออกไปเที่ยวจัง'],[2,'love','ของใหม่น่ารักมาก ชอบที่สุด']],
 'care-doctor':[[2],[2,'happy','หมอมะลิใจดีมาก'],[1,'love','หมอชมว่าหนูเก่ง']],
 'care-dentist':[[1],[2,'happy','ฟันวิ้งเลย ไม่น่ากลัวอย่างที่คิด'],[.7,'regret','ต้องกินขนมน้อยลงแล้วสิ']],
 'care-salon':[[1],[3,'happy','ทรงใหม่น่ารักจัง'],[1,'laugh','โดนหวีแล้วจั๊กจี้']],
 'home-ears':[[2],[2,'happy','หูสะอาดแล้ว ฟังอะไรก็ชัด'],[1,'laugh','เช็ดหูแล้วจั๊กจี้']],
 'home-nap':[[3],[1,'happy','งีบแป๊บเดียวก็สดชื่น'],[.7,'sleepy','ตื่นมายังงัวเงียอยู่เลย']],
 bed:[[2],[3,'happy','หลับเต็มอิ่ม ตื่นมาสดใส',s=>s.energy>70],[1.5,'sleepy','ยังนอนไม่พอเลย',s=>s.energy<=70],[1,'laugh','ฝันเห็นตัวเองขี่ปลาตัวใหญ่'],[.6,'crying','ฝันร้าย ตกใจตื่นขึ้นมา']],
 shower:[[1],[3,'happy','อาบน้ำสะอาด สดชื่นแล้ว'],[.5,'angry','สบู่เข้าตา แสบเลย']],
 dining:[[3],[1,'greed','อร่อยจนอยากได้อีกจาน'],[.8,'sleepy','อิ่มจนหนังท้องตึง หนังตาหย่อน']],
 stroll:[[3],[2,'happy','เดินเล่นแล้วโล่งใจ'],[1,'fascinated','เจอของน่ารักในหน้าต่างร้าน']],
 snack:[[2],[2,'happy','ขนมร้านป้านิ่มอร่อยเหมือนเดิม']],
 chat:[[2],[3,'laugh','คุยกับเพื่อนแล้วขำไม่หยุด'],[2,'love','ได้ใช้เวลาดี ๆ กับเพื่อน'],[.8,'sulk','เพื่อนลืมว่านัดกันไว้'],[.4,'sad','เพื่อนบอกว่าต้องรีบกลับแล้ว']],
 shared:[[2],[2,'laugh','ทำด้วยกันแล้วสนุกกว่าทำคนเดียวเยอะ'],[2,'love','ได้ใช้เวลาดี ๆ กับเพื่อน']],
 'bring-treat':[[1],[3,'love','เพื่อนกินขนมที่ทำให้จนหมดเลย']],
 gift:[[1],[3,'love','เพื่อนยิ้มกว้างตอนได้ของฝาก']],
 harvest:[[2],[2,'happy','ได้กินผักที่ปลูกเองแล้ว']]
};
// When it goes wrong, how she takes it depends on how the day has been so far.
const SLIP={cook:'ทำไหม้ไปนิดหนึ่ง',bake:'ขนมไม่ค่อยฟูเลย',rope:'สะดุดเชือกอีกแล้ว',ball:'บอลกลิ้งหนีไปแล้ว',hula:'ห่วงหล่นลงพื้น'};
export function pickLine(s,lines,random=Math.random){const open=lines.filter(l=>!l[3]||l[3](s)),all=open.reduce((n,l)=>n+l[0],0);let at=random()*all;for(const l of open)if((at-=l[0])<0)return l;return open.at(-1);}
// How she feels once `task` is over; returns the feeling if there is a new one.
export function afterwards(s,task,random=Math.random){
 const now=s.day*1440+s.minute;
 if(task.id==='pet'){
  // Once is comforting, again and again is ticklish.
  s.living.pats=(s.living.pats??[]).filter(t=>now-t<25&&t<=now).concat(now).slice(-6);
  return set(s,...(s.living.pats.length>3?['laugh','ลูบหลายทีจนจั๊กจี้']:['love','ได้รับการลูบหัว รู้สึกอบอุ่นและเป็นที่รัก']));
 }
 if(task.slip)return set(s,...(s.joy<50||random()<.25?['angry',SLIP[task.slip]+' หงุดหงิดจัง']:random()<.6?['laugh',SLIP[task.slip]+' ขำตัวเอง']:['regret',SLIP[task.slip]+' ไว้ลองใหม่']));
 if(task.id==='fishing'&&s.daily.emotion?.id==='regret'){const missed=s.living.memories.filter(e=>e.kind==='fish-miss'&&e.day===s.day&&s.minute-e.minute<240).length;if(missed>1)return set(s,missed>2?'furious':'angry',missed>2?'ปลาหลุดไปสามตัวแล้วนะ':'ปลาหลุดอีกแล้ว');return feeling(s);}
 if(task.id==='cinema-film')return set(s,...FILMS.find(f=>f.id===task.film).after);
 if(task.id.startsWith('move-'))return random()<.5?set(s,'happy','ได้ขยับตัวแล้วสดชื่น'):null;
 const lines=AFTER[task.id.startsWith('shared-')?'shared':task.id];if(!lines)return null;
 // One thing at a time: while something is still on her mind, the next small thing seldom moves her.
 const e=s.daily.emotion,sore=UNHAPPY.includes(feeling(s).id);if(!sore&&e&&now-(e.until-LASTS[e.id])<STEADY&&random()<.75)return null;
 const [,id,why]=pickLine(s,lines,random);if(!id)return null;
 // A nice bath does not undo a good cry. Small pleasures only shorten a bad mood; it takes a friend or a cuddle to end one.
 if(sore&&id==='happy'){if(s.daily.emotion)s.daily.emotion.until-=20;return null;}
 return set(s,id,why);
}
function set(s,id,why){feel(s,id,why);return feeling(s);}
// What a feeling makes her want to do about it, by herself. `kind` is which part of the game carries it out.
const WANTS={
 furious:[{kind:'moment',id:'stretch',reason:'ขอหายใจลึก ๆ ก่อน'}],
 angry:[{kind:'moment',id:'stretch',reason:'หงุดหงิดอยู่ ขอยืดตัวก่อน'},{kind:'move',id:'ball',dry:true,reason:'ไปเตะบอลระบายดีกว่า'}],
 crying:[{kind:'hobby',id:'toy',reason:'อยากกอดตุ๊กตา'}],
 sad:[{kind:'hobby',id:'toy',reason:'ขอกอดตุ๊กตาสักพัก'},{kind:'hobby',id:'listen',reason:'อยากฟังเพลงเงียบ ๆ'},{kind:'friend',day:true,reason:'อยากไปหาเพื่อน'}],
 regret:[{kind:'moment',id:'stretch',reason:'ไม่เป็นไร ไว้เอาใหม่'},{kind:'hobby',id:'listen',reason:'ฟังเพลงให้หายเซ็ง'}],
 sulk:[{kind:'hello',reason:'ไม่มีใครสนใจเลยเหรอ'},{kind:'friend',day:true,reason:'ไปหาเพื่อนก็ได้'}],
 bored:[{kind:'move',id:'hula',reason:'เบื่อแล้ว เล่นฮูลาฮูปดีกว่า'},{kind:'move',id:'rope',dry:true,reason:'เบื่อแล้ว ไปกระโดดเชือกดีกว่า'},{kind:'move',id:'ball',dry:true,reason:'เบื่อแล้ว ไปเดาะบอลดีกว่า'},{kind:'stroll',day:true,dry:true,reason:'อยู่บ้านแล้วเบื่อ ออกไปเดินเล่นดีกว่า'}],
 sleepy:[{kind:'home',id:'nap',day:true,reason:'ขอนอนเล่นบนโซฟาแป๊บหนึ่ง'}],
 love:[{kind:'moment',id:'hum',reason:''},{kind:'move',id:'clap',reason:''}],
 laugh:[{kind:'move',id:'clap',reason:''}],
 happy:[{kind:'move',id:'spin',reason:''},{kind:'move',id:'handsup',reason:''},{kind:'moment',id:'hum',reason:''},{kind:'dance',reason:''}]
};
export function wants(s){const h=s.minute/60,rain=weatherFor(s.day).rain,mood=feeling(s);return (WANTS[mood.id]??[]).filter(w=>(!w.dry||!rain)&&(!w.day||h>=8&&h<19)&&(w.kind!=='move'||s.energy>40));}
// Exercise belongs to the morning, games to the afternoon and hoops to the evening, as they do for most people.
const WORKOUTS={exercise:'ออกกำลังกายตอนเช้ากัน',yoga:'เช้านี้เล่นโยคะยืดตัวดีกว่า',lift:'ยกดัมเบลให้แขนแข็งแรง',bounce:'อยากไปเด้งบนลูกบอล',rings:'ไปโหนห่วงเล่นดีกว่า',legs:'วันนี้บริหารขากัน',waist:'ไปบิดเอวคลายเมื่อย',arms:'วันนี้บริหารแขนกัน'};
export function hourMove(s,random=Math.random){const h=s.minute/60,rain=weatherFor(s.day).rain,done=id=>s.living.memories.some(e=>e.ref===id&&e.day===s.day);if(s.energy<50||UNHAPPY.includes(feeling(s).id))return null;
 if(h>=6.5&&h<10&&!Object.keys(WORKOUTS).some(done)&&random()<.5){const ids=Object.keys(WORKOUTS),id=ids[Math.floor(random()*ids.length)];return {id,reason:WORKOUTS[id]};}
 if(h>=15&&h<18&&!rain){const id=random()<.5?'ball':'rope';if(!done(id)&&random()<.4)return {id,reason:id==='ball'?'อากาศดี ไปเดาะบอลเล่น':'อยากกระโดดเชือก'};}
 if(h>=18&&h<20.5&&!done('hula')&&random()<.4)return {id:'hula',reason:'เล่นฮูลาฮูปย่อยอาหารกัน'};
 return null;}
