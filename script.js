const menuButton = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

const modal = document.querySelector('#productModal');
const productKnowledge = {
  'Pitako USA 18.5SC': { active:'Chlorantraniliprole 18,5% w/w · IRAC 28', mechanism:'Điều biến thụ thể Ryanodine', analysis:'Làm giải phóng canxi trong tế bào cơ, sâu ngừng ăn nhanh, co cơ và mất khả năng vận động. Mạnh nhất trên sâu non bộ cánh vảy ở tuổi nhỏ.', targets:['01 · Sâu keo mùa thu trên ngô','02 · Sâu cuốn lá lúa','03 · Sâu đục thân, sâu ăn lá'], note:'Đối tượng đăng ký trên nhãn hiện có: sâu keo mùa thu trên ngô.', atlas:'insect', pos:'0% 0%', pest:'Sâu non bộ cánh vảy – minh họa sâu cuốn lá' },
  'Sharking 25SC': { active:'Chlorantraniliprole 15% + Chlorfenapyr 10% · IRAC 28 + 13', mechanism:'Tác động cơ + phá vỡ tạo năng lượng', analysis:'Hai cơ chế bổ trợ: Chlorantraniliprole làm sâu ngừng ăn; Chlorfenapyr sau hoạt hóa làm gián đoạn tạo ATP. Hữu hiệu với sâu miệng nhai và quần thể khó kiểm soát.', targets:['01 · Sâu keo mùa thu trên ngô','02 · Sâu đục thân lúa','03 · Sâu đục quả','04 · Sâu cuốn lá lúa','05 · Sâu xanh, sâu ăn lá'], note:'Đối tượng đăng ký trên nhãn: sâu keo trên ngô. Sâu đục thân lúa, sâu đục quả, sâu cuốn lá và sâu xanh là nhóm ưu tiên tham khảo theo cơ chế hoạt chất; chỉ sử dụng khi nhãn có đúng cây trồng và đối tượng.', atlas:'insect', pos:'0% 0%', pest:'Sâu miệng nhai – ưu tiên sâu keo, sâu đục thân và sâu đục quả' },
  'Cetamiusavb 35WG': { active:'Acetamiprid 15% + Flonicamid 20% · IRAC 4A + 29', mechanism:'Tác động thần kinh + ngừng chích hút', analysis:'Acetamiprid tác động lên thụ thể nicotinic; Flonicamid làm côn trùng ngừng chích hút. Phối hợp phù hợp nhóm chích hút, đặc biệt bọ trĩ và rệp.', targets:['01 · Bọ trĩ trên hoa cúc','02 · Rệp mềm','03 · Bọ phấn'], note:'Đối tượng đăng ký trên nhãn: bọ trĩ trên hoa cúc.', atlas:'insect', pos:'50% 100%', pest:'Bọ trĩ và triệu chứng chích hút' },
  'SV-Stellar 30SC': { active:'Clothianidin 30% w/w · IRAC 4A', mechanism:'Chủ vận thụ thể nicotinic acetylcholine', analysis:'Hoạt chất lưu dẫn, tác động tiếp xúc và vị độc lên hệ thần kinh côn trùng. Thích hợp hơn với nhóm chích hút so với sâu lớn miệng nhai.', targets:['01 · Rệp mềm','02 · Rầy nâu','03 · Bọ phấn'], note:'Cây trồng và đối tượng cụ thể phải đối chiếu đúng nhãn.', atlas:'insect', pos:'50% 0%', pest:'Nhóm côn trùng chích hút' },
  'Unizeb M-45 80WP': { active:'Mancozeb 80% w/w · FRAC M03', mechanism:'Tiếp xúc đa điểm – phòng bệnh', analysis:'Ức chế nhiều enzyme chứa nhóm sulfhydryl của nấm bệnh. Tác động đa điểm giúp quản lý nguy cơ kháng nhưng cần phủ đều bề mặt trước hoặc sớm khi bệnh xuất hiện.', targets:['01 · Thán thư trên thanh long','02 · Sương mai, mốc sương','03 · Đốm lá do nấm'], note:'Đối tượng đăng ký trên nhãn: thán thư trên thanh long.', atlas:'disease', pos:'50% 0%', pest:'Tổn thương thán thư, đốm lá do nấm' },
  'IMITADO 350SC': { active:'Imidacloprid 350 g/L · IRAC 4A', mechanism:'Tác động hệ thần kinh – lưu dẫn', analysis:'Gắn lên thụ thể nicotinic acetylcholine, gây rối loạn dẫn truyền thần kinh. Hữu hiệu chủ yếu với côn trùng chích hút trên đọt và mặt dưới lá.', targets:['01 · Rệp mềm','02 · Bọ phấn','03 · Bọ trĩ'], note:'Chỉ dùng cho cây trồng, đối tượng và liều lượng ghi trên nhãn.', atlas:'insect', pos:'100% 100%', pest:'Côn trùng chích hút trên đọt non' },
  'TukTuk 20SC': { active:'Lambda-cyhalothrin + Thiamethoxam · IRAC 3A + 4A', mechanism:'Hạ gục tiếp xúc + lưu dẫn thần kinh', analysis:'Pyrethroid tạo hiệu ứng hạ gục nhanh; Thiamethoxam bổ sung tính lưu dẫn với nhóm chích hút. Cần quản lý thiên địch và tránh lặp lại cùng nhóm cơ chế.', targets:['01 · Rầy nâu','02 · Rệp mềm','03 · Bọ phấn'], note:'Chưa có đầy đủ mặt sau nhãn; không hiển thị liều dùng.', atlas:'insect', pos:'100% 100%', pest:'Nhóm chích hút trên đọt và lá non' },
  'Nofada 822WP': { active:'Tricyclazole 440 + Isoprothiolane 350 + Hexaconazole 32 g/kg', mechanism:'Ức chế melanin + phospholipid + sterol', analysis:'Ba cơ chế bổ trợ cho bệnh đạo ôn: hạn chế hình thành đĩa áp, cản trở xâm nhiễm và ức chế phát triển sợi nấm. Ưu tiên bảo vệ lá và cổ bông theo đúng nhãn.', targets:['01 · Đạo ôn lá trên lúa','02 · Đạo ôn cổ bông','03 · Đạo ôn trên lúa giai đoạn sớm'], note:'Đối tượng đăng ký trên nhãn: đạo ôn trên lúa; thời gian cách ly 14 ngày. Ba mục ưu tiên thể hiện các vị trí và giai đoạn nhận diện của cùng nhóm bệnh đạo ôn.', atlas:'disease', pos:'0% 0%', pest:'Vết bệnh đạo ôn hình thoi trên lá lúa' },
  'Masterone 26SC': { active:'Fenoxanil 20% + Kresoxim-methyl 6% · FRAC 16.1 + 11', mechanism:'Ức chế hình thành melanin + hô hấp ty thể', analysis:'Fenoxanil cản trở xâm nhiễm; Kresoxim-methyl chặn truyền electron tại phức hợp III. Phối hợp cho tác động phòng và trị sớm, cần luân phiên nhóm FRAC.', targets:['01 · Thán thư trên cà phê','02 · Thán thư trên quả cà phê','03 · Đốm lá do nấm'], note:'Đối tượng đăng ký trên nhãn: thán thư trên cà phê; cách ly 10 ngày. Mục 02–03 hỗ trợ nhận diện vị trí và nhóm triệu chứng ưu tiên; sử dụng theo đúng nhãn.', atlas:'disease', pos:'100% 100%', pest:'Thán thư trên lá và quả cà phê' },
  'Rhett 60WG': { active:'Metiram 55% + Pyraclostrobin 5% · FRAC M03 + 11', mechanism:'Tiếp xúc đa điểm + ức chế hô hấp ty thể', analysis:'Metiram tạo lớp bảo vệ tiếp xúc đa điểm, tác động lên nhiều enzyme của nấm bệnh. Pyraclostrobin có tính nội hấp và lưu dẫn, ức chế truyền electron tại phức hợp III. Phối hợp phù hợp cho phòng bệnh và can thiệp sớm; cần luân phiên cơ chế để quản lý kháng.', targets:['01 · Rỉ sắt trên hoa cúc','02 · Đốm lá do nấm','03 · Bệnh nấm trên lá giai đoạn sớm'], note:'Đối tượng đăng ký trên nhãn: rỉ sắt trên hoa cúc. Liều 1,3 kg/ha; lượng nước 500 lít/ha; cách ly 7 ngày. Mục 02–03 là nhóm triệu chứng ưu tiên tham khảo theo cơ chế; chỉ sử dụng khi phù hợp hướng dẫn trên nhãn.', atlas:'disease', pos:'50% 100%', pest:'Rỉ sắt – các ổ bào tử màu vàng cam trên lá' },
  'Matsu Power 12SC': { active:'Chlorfenapyr 9,5% + Lufenuron 2,5% · IRAC 13 + 15', mechanism:'Phá vỡ tạo năng lượng + ức chế tổng hợp chitin', analysis:'Chlorfenapyr được hoạt hóa trong cơ thể côn trùng, làm gián đoạn quá trình tạo ATP; Lufenuron ức chế tạo chitin khiến sâu non không thể lột xác bình thường. Hai cơ chế bổ trợ cho tác động tiếp xúc, vị độc và khả năng kiểm soát kéo dài trên sâu non.', targets:['01 · Sâu keo mùa thu trên ngô','02 · Sâu cuốn lá lúa','03 · Sâu xanh, sâu ăn lá'], note:'Đối tượng đăng ký trên nhãn: sâu keo mùa thu trên ngô. Liều 0,4 lít/ha; lượng nước 500 lít/ha hoặc pha 30 ml cho 18–20 lít nước; phun khi sâu tuổi 1–2; cách ly 14 ngày. Mục 02–03 là nhóm ưu tiên tham khảo; sử dụng theo đúng nhãn.', atlas:'insect', pos:'0% 0%', pest:'Sâu keo mùa thu – sâu non gây hại trong nõn ngô' },
  'Gli-Phos 44EC': { active:'Cypermethrin 4% + Profenofos 40% · IRAC 3A + 1B', mechanism:'Điều biến kênh natri + ức chế acetylcholinesterase', analysis:'Cypermethrin cho tác động tiếp xúc và hạ gục nhanh; Profenofos bổ sung tác động tiếp xúc, vị độc và ức chế dẫn truyền thần kinh. Phối hợp hai nhóm cơ chế để kiểm soát sâu non ăn lá theo đúng hướng dẫn trên nhãn.', targets:['01 · Sâu xanh da láng trên lạc','02 · Sâu khoang','03 · Sâu cuốn lá','04 · Sâu đục quả'], note:'Đối tượng đăng ký trong danh mục hiện có: sâu xanh da láng trên lạc. Sâu khoang, sâu cuốn lá và sâu đục quả là nhóm ưu tiên tham khảo theo cơ chế hoạt chất; chỉ sử dụng khi nhãn có đúng cây trồng và đối tượng.', atlas:'insect', pos:'0% 0%', pest:'Sâu non ăn lá – sâu xanh da láng' },
  'NISS 7.8SC': { active:'Chlorfenapyr 5% + Lambda-cyhalothrin 2,8% · IRAC 13 + 3A', mechanism:'Phá vỡ tạo năng lượng + điều biến kênh natri', analysis:'Chlorfenapyr được hoạt hóa trong cơ thể côn trùng và làm gián đoạn quá trình tạo ATP; Lambda-cyhalothrin bổ sung hiệu ứng hạ gục nhanh qua tác động lên kênh natri. Phối hợp cho tác động tiếp xúc và vị độc trên sâu non.', targets:['01 · Sâu khoang trên lạc','02 · Sâu xanh da láng','03 · Sâu cuốn lá','04 · Sâu keo mùa thu trên ngô'], note:'Đối tượng đăng ký trong danh mục hiện có: sâu khoang trên lạc. Liều 0,6 lít/ha; lượng nước 500 lít/ha; phun một lần khi sâu non tuổi 1–2 xuất hiện; cách ly 10 ngày. Các đối tượng còn lại là nhóm ưu tiên tham khảo theo cơ chế; chỉ sử dụng khi phù hợp hướng dẫn trên nhãn.', atlas:'insect', pos:'0% 0%', pest:'Sâu khoang – sâu non gây hại trên lá' },
  'Techtimex 50WG': { active:'Emamectin benzoate 49 g/kg + Matrine 1 g/kg · IRAC 6 + hoạt chất sinh học', mechanism:'Kích hoạt kênh chloride + tác động thần kinh đa điểm', analysis:'Emamectin benzoate làm tăng dòng ion chloride qua màng tế bào thần kinh, khiến sâu nhanh ngừng ăn, tê liệt và chết. Matrine có nguồn gốc thảo mộc, bổ sung tác động tiếp xúc và vị độc. Phối hợp phù hợp để kiểm soát sâu non ăn lá và hỗ trợ quản lý tính kháng.', targets:['01 · Sâu cuốn lá trên lúa','02 · Sâu keo mùa thu trên ngô','03 · Sâu xanh, sâu ăn lá'], note:'Đối tượng đăng ký trên nhãn: sâu cuốn lá trên lúa. Liều 100–150 g/ha; lượng nước 400–600 lít/ha; phun khi sâu tuổi 1–2; cách ly 7 ngày. Mục 02–03 là nhóm ưu tiên tham khảo; sử dụng theo đúng nhãn.', atlas:'insect', pos:'0% 0%', pest:'Sâu cuốn lá nhỏ – sâu non cuốn lá và cạo biểu bì lúa' }
  ,'Rocky 150SC': { active:'Bifenthrin 50 g/L + Flonicamid 100 g/L · IRAC 3A + 29', mechanism:'Tác động thần kinh + ngừng chích hút', analysis:'Bifenthrin cho tác động tiếp xúc và vị độc; Flonicamid làm côn trùng chích hút nhanh ngừng ăn. Phối hợp hai cơ chế để kiểm soát nhóm côn trùng chích hút và gây hại trên lá.', targets:['01 · Bọ phấn trắng trên sắn','02 · Bọ trĩ','03 · Rầy xanh'], note:'Đối tượng đăng ký trên nhãn: bọ phấn trắng trên sắn. Liều 0,8 lít/ha; lượng nước 500 lít/ha; phun khi mật độ khoảng 5–7 con/lá; cách ly 14 ngày. Bọ trĩ và rầy xanh là nhóm đối tượng ưu tiên tư vấn; chỉ sử dụng khi phù hợp hướng dẫn trên nhãn.', atlas:'insect', pos:'100% 100%', pest:'Bọ phấn trắng, bọ trĩ và rầy xanh' }
  ,'SAMTAKO 20SC': { active:'Chlorantraniliprole 16% + Indoxacarb 4% · IRAC 28 + 22A', mechanism:'Điều biến thụ thể Ryanodine + chặn kênh natri', analysis:'Chlorantraniliprole làm rối loạn cân bằng canxi trong tế bào cơ; Indoxacarb chặn kênh natri của hệ thần kinh. Sâu nhanh ngừng ăn, bất động rồi chết sau khi tiếp xúc hoặc ăn phải thuốc.', targets:['01 · Sâu keo mùa thu trên ngô','02 · Sâu đục thân lúa','03 · Sâu đục quả','04 · Sâu cuốn lá lúa'], note:'Đối tượng đăng ký trên nhãn: sâu keo mùa thu trên ngô. Liều 0,25 lít/ha; lượng nước 500 lít/ha; phun khi mật độ 1–2 con/cây; cách ly 7 ngày. Sâu đục thân lúa, sâu đục quả và sâu cuốn lá là nhóm ưu tiên tham khảo theo hoạt chất; chỉ sử dụng khi nhãn có đúng cây trồng và đối tượng.', atlas:'insect', pos:'0% 0%', pest:'Sâu keo, sâu đục thân lúa, sâu đục quả và sâu cuốn lá' }
  ,'Thiagold 680WG': { active:'Thiamethoxam 680 g/kg · IRAC 4A', mechanism:'Chủ vận thụ thể nicotinic acetylcholine – lưu dẫn', analysis:'Thiamethoxam gắn lên thụ thể nicotinic acetylcholine ở hệ thần kinh côn trùng, gây rối loạn dẫn truyền thần kinh, côn trùng ngừng ăn, tê liệt và chết. Hoạt chất có tính lưu dẫn mạnh, hấp thu qua rễ và vận chuyển lên lá non, đồng thời có tác động tiếp xúc và vị độc. Phù hợp với nhóm côn trùng chích hút như bọ trĩ, rệp mềm, bọ phấn.', targets:['01 · Bọ trĩ trên lạc','02 · Rệp mềm','03 · Bọ phấn'], note:'Đối tượng đăng ký theo danh mục 2026: bọ trĩ trên lạc. Liều lượng và thời gian cách ly phải theo đúng hướng dẫn trên nhãn bao bì. Rệp mềm và bọ phấn là nhóm ưu tiên tham khảo theo cơ chế hoạt chất; chỉ sử dụng khi nhãn có đúng cây trồng và đối tượng.', atlas:'insect', pos:'50% 0%', pest:'Bọ trĩ – côn trùng chích hút nhỏ gây cháy lá' }
  ,'Zingard 80WG': { active:'Cyromazine (tối thiểu 95%) · IRAC 17', mechanism:'Ức chế sinh trưởng và lột xác của ấu trùng ruồi hai cánh', analysis:'Cyromazine làm gián đoạn quá trình hình thành và tổ chức lớp cutin, khiến ấu trùng không thể lột xác và phát triển thành nhộng bình thường. Thuốc tác động chủ yếu lên giai đoạn ấu trùng, hiệu lực thể hiện chậm hơn nhóm thần kinh nhưng ít ảnh hưởng thiên địch và ong bò. Cần phun sớm khi ấu trùng tuổi 1–2 mới xuất hiện để đạt hiệu lực cao nhất.', targets:['01 · Dòi đục lá trên cà chua','02 · Sâu vẽ bùa trên cam','03 · Ruồi đục lá trên rau màu'], note:'Đối tượng đăng ký theo danh mục 2026: dòi đục lá trên cà chua (200 g/ha, cách ly 5 ngày) và sâu vẽ bùa trên cam (0,025%, cách ly 7 ngày). Lượng nước 400–600 lít/ha trên cà chua và 600–800 lít/ha trên cam. Chỉ sử dụng theo đúng cây trồng, liều lượng và thời gian cách ly ghi trên nhãn.', atlas:'insect', pos:'50% 100%', pest:'Dòi đục lá và sâu vẽ bùa – ấu trùng gây hư hại trong mô lá' }
};

const pestPhotos = {
  'Sâu xanh da láng trên lạc':'assets/pests/beet-armyworm-larva.webp',
  'Sâu xanh da láng':'assets/pests/beet-armyworm-larva.webp',
  'Sâu khoang trên lạc':'assets/pests/tobacco-cutworm-larva.webp',
  'Sâu khoang':'assets/pests/tobacco-cutworm-larva.webp',
  'Sâu keo mùa thu trên ngô':'assets/pests/fall-armyworm-larva.jpg',
  'Sâu cuốn lá lúa':'assets/pests/rice-leaf-folder-larva.jpg',
  'Sâu cuốn lá trên lúa':'assets/pests/rice-leaf-folder-larva.jpg',
  'Sâu đục thân, sâu ăn lá':'assets/pests/rice-stem-borer-inside-rice-v2.png',
  'Sâu ăn lá, sâu xanh':'assets/pests/geometer-caterpillar.webp',
  'Sâu xanh, sâu ăn lá':'assets/pests/geometer-caterpillar.webp',
  'Sâu ăn lá tuổi nhỏ':'assets/pests/fall-armyworm-larva.jpg',
  'Sâu non bộ cánh vảy':'assets/pests/fall-armyworm-larva.jpg',
  'Bọ trĩ trên hoa cúc':'assets/pests/thrips.jpg',
  'Bọ trĩ':'assets/pests/thrips.jpg',
  'Sâu đục thân':'assets/pests/rice-stem-borer-inside-rice-v2.png',
  'Sâu đục thân lúa':'assets/pests/rice-stem-borer-inside-rice-v2.png',
  'Sâu đục quả':'assets/pests/tomato-fruit-borer.webp',
  'Sâu cuốn lá':'assets/pests/rice-leaf-folder-larva.jpg',
  'Rệp mềm':'assets/pests/aphid.jpg',
  'Rầy nâu':'assets/pests/brown-planthopper.jpg',
  'Rầy xanh':'assets/pests/tea-green-leafhopper.webp',
  'Bọ phấn, côn trùng chích hút':'assets/pests/cassava-whitefly-v1.png',
  'Bọ phấn':'assets/pests/cassava-whitefly-v1.png',
  'Bọ phấn trắng trên sắn':'assets/pests/cassava-whitefly-v1.png',
  'Bọ nhảy':'assets/pests/flea-beetle-damage-v1.png',
  'Thán thư trên thanh long':'assets/pests/dragon-fruit-anthracnose.webp',
  'Sương mai, mốc sương':'assets/pests/downy-mildew-cucumber.jpg',
  'Đốm lá do nấm':'assets/pests/tea-anthracnose.webp',
  'Rỉ sắt trên hoa cúc':'assets/pests/chrysanthemum-rust-v1.png',
  'Đạo ôn lá trên lúa':'assets/pests/rice-blast.jpg',
  'Đạo ôn cổ bông':'assets/pests/rice-neck-blast.webp',
  'Nhóm bệnh nấm trên lúa theo nhãn':'assets/pests/rice-blast.jpg',
  'Đạo ôn trên lúa giai đoạn sớm':'assets/pests/rice-blast.jpg',
  'Thán thư trên cà phê':'assets/pests/coffee-anthracnose.webp',
  'Thán thư trên quả cà phê':'assets/pests/coffee-anthracnose.webp',
  'Bệnh nấm giai đoạn xâm nhiễm sớm':'assets/pests/coffee-anthracnose.webp',
  'Nhóm bệnh nấm ở giai đoạn mới xuất hiện':'assets/pests/chrysanthemum-rust-v1.png',
  'Bệnh nấm trên lá giai đoạn sớm':'assets/pests/chrysanthemum-rust-v1.png',
  'Bảo vệ lá theo phạm vi ghi trên nhãn':'assets/pests/chrysanthemum-rust-v1.png'
};

const representativeTargets = new Set([
  'Sâu đục thân, sâu ăn lá', 'Sâu ăn lá, sâu xanh', 'Sâu ăn lá tuổi nhỏ', 'Sâu non bộ cánh vảy',
  'Sương mai, mốc sương', 'Đốm lá do nấm', 'Nhóm bệnh nấm trên lúa theo nhãn',
  'Bệnh nấm giai đoạn xâm nhiễm sớm', 'Nhóm bệnh nấm ở giai đoạn mới xuất hiện', 'Bệnh nấm trên lá giai đoạn sớm',
  'Bảo vệ lá theo phạm vi ghi trên nhãn'
]);
const illustrativeTargets = new Set([
  'Sâu đục thân', 'Sâu đục thân, sâu ăn lá', 'Bọ phấn', 'Bọ phấn trắng trên sắn',
  'Bọ nhảy', 'Rỉ sắt trên hoa cúc', 'Nhóm bệnh nấm ở giai đoạn mới xuất hiện',
  'Bảo vệ lá theo phạm vi ghi trên nhãn'
]);

function targetLabel(target) { return target.replace(/^\d+\s*·?\s*/, ''); }

function openProductModal(card) {
  const name = card.querySelector('h3').textContent.trim();
  const image = card.querySelector('img');
  const info = productKnowledge[name] || { targets: ['Liên hệ chuyên viên để đối chiếu nhãn'], note: 'Thông tin đang được cập nhật theo nhãn sản phẩm.' };
  document.querySelector('#modalProductName').textContent = name;
  const modalProductImage = document.querySelector('#modalProductImage');
  modalProductImage.src = image.src;
  modalProductImage.alt = image.alt;
  modalProductImage.classList.toggle('compact-product-image', name === 'Gli-Phos 44EC' || name === 'NISS 7.8SC');
  document.querySelector('#modalActive').textContent = info.active;
  document.querySelector('#modalMechanism').textContent = info.mechanism;
  document.querySelector('#modalAnalysis').textContent = info.analysis;
  const targetBox = document.querySelector('#modalTargets');
  targetBox.innerHTML = info.targets.map((target, index) => `<button type="button" class="${index === 0 ? 'active' : ''}" data-target-index="${index}">${target}</button>`).join('');
  document.querySelector('#modalNote').textContent = info.note;
  const pestImage = document.querySelector('#modalPestImage');
  pestImage.style.backgroundImage = `url("assets/atlas-${info.atlas === 'disease' ? 'benh-hai' : 'con-trung'}-v3.png")`;
  pestImage.style.backgroundPosition = info.pos;
  pestImage.setAttribute('aria-label', info.pest);
  document.querySelector('#modalPestCaption').textContent = info.pest;
  const showTarget = (button) => {
    targetBox.querySelectorAll('button').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const label = targetLabel(button.textContent);
    pestImage.style.opacity = '.25';
    setTimeout(() => {
      const exactPhoto = pestPhotos[label] || (typeof libraryPhotos !== 'undefined' ? libraryPhotos[label] : null);
      pestImage.style.backgroundImage = exactPhoto ? `url("${exactPhoto}")` : 'none';
      pestImage.style.backgroundSize = exactPhoto ? 'contain' : 'auto';
      pestImage.style.backgroundPosition = 'center';
      pestImage.classList.toggle('photo-pending', !exactPhoto);
      document.querySelector('#modalPestCaption').textContent = exactPhoto
        ? `${label} · ${illustrativeTargets.has(label) ? 'ảnh minh họa sâu gây hại trong thân lúa' : representativeTargets.has(label) ? 'ảnh đại diện cho nhóm đối tượng' : 'ảnh nhận diện đúng đối tượng'}`
        : `${label} · chưa hiển thị ảnh để tránh dùng sai đối tượng`;
      pestImage.setAttribute('aria-label', button.textContent);
      pestImage.style.opacity = '1';
    }, 160);
  };
  targetBox.querySelectorAll('button').forEach(button => button.addEventListener('click', () => showTarget(button)));
  showTarget(targetBox.querySelector('button'));
  modal.showModal();
}

document.querySelectorAll('.catalog-card').forEach(card => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Xem chi tiết ${card.querySelector('h3').textContent.trim()}`);
  card.addEventListener('click', event => { if (!event.target.closest('a')) openProductModal(card); });
  card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProductModal(card); } });
});
document.querySelectorAll('.featured-detail').forEach(button => button.addEventListener('click', () => {
  const name = button.closest('[data-featured]').dataset.featured;
  const card = [...document.querySelectorAll('.catalog-card')].find(item => item.querySelector('h3').textContent.trim() === name);
  if (card) openProductModal(card);
}));

let featuredIndex = 0;
const featuredSlides = [...document.querySelectorAll('.featured-slide')];
const featuredDots = [...document.querySelectorAll('.slider-dots button')];
function showFeatured(index) {
  featuredIndex = (index + featuredSlides.length) % featuredSlides.length;
  document.querySelector('.featured-track').style.transform = `translateX(-${featuredIndex * 100}%)`;
  featuredSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === featuredIndex));
  featuredDots.forEach((dot, i) => dot.classList.toggle('active', i === featuredIndex));
}
document.querySelector('.slider-prev').addEventListener('click', () => showFeatured(featuredIndex - 1));
document.querySelector('.slider-next').addEventListener('click', () => showFeatured(featuredIndex + 1));
featuredDots.forEach((dot, i) => dot.addEventListener('click', () => showFeatured(i)));
setInterval(() => showFeatured(featuredIndex + 1), 6500);

const cropLibrary = {
  rice:[['Sâu cuốn lá nhỏ','Lá bị cuốn, phần biểu bì bị cạo trắng','insect','0% 0%'],['Rầy nâu','Chích hút bẹ, gây cháy rầy','insect','50% 0%'],['Sâu đục thân lúa','Dảnh héo hoặc bông bạc, thân có lỗ đục','insect','0% 0%'],['Đạo ôn','Vết hình thoi, tâm xám, viền nâu','disease','0% 0%'],['Đen lép hạt','Vỏ trấu đổi màu, hạt lép hoặc gạo giảm phẩm chất','disease','50% 100%'],['Bệnh khô vằn lúa','Vết bầu dục xanh xám, viền nâu trên bẹ lá sát mặt nước','disease','50% 50%'],['Bệnh bạc lá lúa','Vết vàng úa từ chóp và mép lá, lan dài với rìa gợn sóng','disease','50% 50%'],['Bệnh đốm nâu lúa','Đốm bầu dục nâu, tâm xám và có quầng vàng trên lá','disease','50% 50%']],
  tea:[['Bọ xít muỗi','Chích đọt non, tạo vết thâm','insect','100% 0%'],['Bọ trĩ','Lá non quăn, bề mặt hóa đồng','insect','50% 100%'],['Rầy xanh','Chích hút búp và lá non, mép lá cháy vàng','insect','50% 0%'],['Thán thư chè','Vết nâu lan rộng trên lá','disease','50% 0%'],['Phồng rộp lá chè','Mặt lá nổi phồng, mặt dưới có ổ bào tử trắng','disease','50% 100%'],['Nhện đỏ hại chè','Mặt dưới lá có nhện đỏ li ti và tơ mịn, lá chuyển màu đồng','insect','50% 50%'],['Sâu đo hại chè','Sâu ăn khuyết mép và thủng lá, lộ rõ gân lá khi hại nặng','insect','50% 50%'],['Bệnh đốm xám chè','Đốm tròn tâm xám trắng, viền nâu và có chấm đen nhỏ','disease','50% 50%']],
  lychee:[['Bọ xít','Chích hút chồi, hoa và quả non làm rụng','insect','100% 0%'],['Sâu đo','Sâu ăn khuyết lá và lộc non','insect','0% 0%'],['Sâu que','Ẩn giống cành nhỏ, ăn lá và chồi non','insect','0% 0%'],['Thán thư vải','Vết nâu đen trên lá, hoa và quả','disease','100% 100%'],['Sương mai vải','Mốc trắng trên quả, gây thối và rụng quả','disease','100% 0%']],
  cucumber:[['Bọ trĩ','Hoa, lá non bị chích hút','insect','0% 100%'],['Rệp mềm','Tập trung mặt dưới lá, tiết mật','insect','100% 100%'],['Sương mai','Vết vàng góc cạnh theo gân lá','disease','100% 0%'],['Bọ phấn trắng dưa chuột','Con trắng nhỏ và ấu trùng bám dưới lá, lá vàng và có mật ngọt','insect','50% 50%'],['Ruồi đục lá dưa chuột','Đường hầm trắng ngoằn ngoèo trên phiến lá','insect','50% 50%'],['Ruồi đục quả dưa chuột','Quả có vết châm, bên trong có dòi và mô quả thối mềm','insect','50% 50%'],['Bệnh phấn trắng dưa chuột','Mảng bột trắng phủ mặt lá, lá vàng và khô sớm','disease','50% 50%'],['Bệnh thán thư dưa chuột','Vết nâu lõm trên lá và quả, có khối bào tử hồng cam','disease','50% 50%']],
  durian:[['Rệp sáp','Cụm sáp trắng trên trái và cuống','insect','50% 100%'],['Bọ trĩ','Gây sẹo vỏ trái non','insect','0% 100%'],['Bệnh vàng lá thối rễ','Lá vàng, rụng dần; rễ thối đen và tuột vỏ','disease','50% 50%'],['Bệnh nứt thân xì mủ','Vỏ thân nứt, chảy nhựa nâu và khô cành','disease','50% 50%'],['Bệnh cháy lá chết ngọn','Mép lá cháy lan vào trong, ngọn non khô chết','disease','50% 50%'],['Bệnh thán thư sầu riêng','Đốm nâu có vòng đồng tâm trên lá, có thể hại hoa và trái','disease','50% 50%'],['Bệnh thối trái sầu riêng','Mảng thối nhũn nâu đen lan nhanh trên vỏ trái','disease','50% 50%']],
  citrus:[['Sâu vẽ bùa cam quýt','Đường hầm ngoằn ngoèo màu trắng bạc trên lá non, lá quăn queo','insect','50% 50%'],['Rầy chổng cánh','Chích hút chồi non và truyền bệnh vàng lá gân xanh','insect','50% 50%'],['Nhện đỏ, nhện vàng cam quýt','Chích hút lá non, hoa và vỏ trái làm lá cằn, vỏ sần rám','insect','50% 50%'],['Rệp sáp và rệp vảy cam quýt','Bám thành cụm ở bẹ lá, cành và quả; tiết mật gây nấm bồ hóng','insect','50% 50%'],['Sâu đục thân, cành và quả cam quýt','Lỗ đục có phân gỗ; cành héo khô, quả rụng non','insect','50% 50%'],['Bệnh vàng lá gân xanh','Lá vàng loang lổ nhưng gân còn xanh, quả nhỏ méo và chín lệch','disease','50% 50%'],['Bệnh Tristeza','Cây lùn, vàng lá, suy kiệt nhanh và có thể lõm gỗ','disease','50% 50%'],['Bệnh thối gốc, chảy mủ cam quýt','Vỏ gốc thối nâu, nứt và chảy nhựa; cây vàng lá, rụng lá','disease','50% 50%'],['Bệnh ghẻ và loét cam quýt','Mụn sần, vết loét trên lá, cành non và vỏ quả','disease','50% 50%'],['Bệnh thán thư cam quýt','Khô cành, rụng hoa; vết nâu lõm trên quả vào mùa mưa','disease','50% 50%']],
  coffee:[['Rệp sáp và rệp vảy cà phê','Bám ở búp, lá non, cành, chùm quả và rễ; tiết mật gây nấm bồ hóng','insect','50% 50%'],['Mọt đục quả cà phê','Lỗ đục nhỏ trên quả, hạt bị rỗng và giảm chất lượng','insect','50% 50%'],['Mọt đục cành, đục thân cà phê','Lỗ đục có mùn cưa; cành héo khô hoặc gãy','insect','50% 50%'],['Tuyến trùng hại rễ cà phê','Rễ có nốt sần, thối; lá vàng và cây héo rũ','insect','50% 50%'],['Bệnh rỉ sắt cà phê','Đốm vàng cam như bột sắt ở mặt dưới lá','disease','50% 50%'],['Bệnh thán thư cà phê','Vết thâm tròn trên lá, cành và quả; quả khô đen, rụng','disease','50% 50%'],['Bệnh nấm hồng cà phê','Lớp nấm màu hồng trên vỏ cành, làm cành nứt và chết khô','disease','50% 50%']],
  dragonfruit:[['Rệp sáp thanh long','Cụm sáp trắng bám trên cành, tai quả và quả','insect','50% 50%'],['Ruồi đục quả thanh long','Vết châm nhỏ, thịt quả bị dòi phá và thối nhũn','insect','50% 50%'],['Ốc sên hại thanh long','Cạo vỏ cành non và tai quả, để lại vết xước nham nhở','insect','50% 50%'],['Bệnh thán thư thanh long','Vết nâu đen lõm tròn, có khối bào tử hồng cam','disease','50% 50%'],['Bệnh đốm nâu thanh long','Đốm vàng nâu khô, sần và lan thành mảng trên cành','disease','50% 50%'],['Bệnh thối cành, thối quả thanh long','Mô úng nước, nâu mềm và thối lan nhanh','disease','50% 50%']],
  tomato:[['Bọ phấn trắng cà chua','Con trưởng thành và ấu trùng tập trung dưới lá, tiết mật','insect','50% 50%'],['Sâu vẽ bùa cà chua','Đường hầm trắng ngoằn ngoèo trên phiến lá','insect','50% 50%'],['Sâu đục quả cà chua','Quả có lỗ đục, phân sâu và phần thịt bị ăn rỗng','insect','50% 50%'],['Bệnh mốc sương cà chua','Vết nâu úng bất định trên lá, quả có mảng nâu cứng','disease','50% 50%'],['Bệnh héo xanh vi khuẩn cà chua','Cây héo đột ngột khi lá còn xanh, mạch dẫn hóa nâu','disease','50% 50%'],['Bệnh xoăn vàng lá cà chua','Lá ngọn nhỏ, xoăn vàng; cây lùn và ít đậu quả','disease','50% 50%']],
  crucifer:[['Sâu tơ hại rau','Sâu non ăn biểu bì tạo lỗ thủng nhỏ trên lá','insect','50% 50%'],['Bọ nhảy hại rau','Lá có nhiều lỗ tròn nhỏ như bị bắn đạn','insect','50% 50%'],['Rệp xám hại rau','Cụm rệp phủ sáp xám bám mặt dưới lá và nõn','insect','50% 50%'],['Bệnh thối đen cải bắp','Vết vàng hình chữ V từ mép lá, gân lá sẫm đen','disease','50% 50%'],['Bệnh sưng rễ cây hoa thập tự','Rễ phình thành u lớn, cây còi và héo khi nắng','disease','50% 50%'],['Bệnh sương mai rau họ cải','Đốm vàng góc cạnh, mặt dưới có lớp mốc xám trắng','disease','50% 50%']],
  onion:[['Bọ trĩ hại hành','Lá có vệt bạc, quăn và khô đầu; bọ ẩn trong bẹ lá','insect','50% 50%'],['Ruồi đục lá hành','Đường hầm trắng ngoằn ngoèo dọc lá hành','insect','50% 50%'],['Sâu xám hại hành','Cắn ngang cây con sát mặt đất, thường ẩn trong đất','insect','50% 50%'],['Bệnh đốm tím hành','Vết tím nâu hình bầu dục có vòng đồng tâm và quầng vàng','disease','50% 50%'],['Bệnh sương mai hành','Vết nhạt kéo dài, phủ mốc xám tím khi ẩm','disease','50% 50%'],['Bệnh thối gốc củ hành','Đế củ thối nâu, rễ mục và lá vàng héo','disease','50% 50%']],
  rose:[['Bọ trĩ hại hoa hồng','Cánh hoa sạm nâu, biến dạng; bọ ẩn sâu trong nụ','insect','50% 50%'],['Rệp mềm hoa hồng','Tập trung trên đọt và nụ, làm chồi cong và dính mật','insect','50% 50%'],['Nhện đỏ hoa hồng','Lá lấm tấm vàng, mặt dưới có nhện nhỏ và tơ mịn','insect','50% 50%'],['Bệnh đốm đen hoa hồng','Đốm đen viền tua, quanh vết bệnh vàng và lá rụng','disease','50% 50%'],['Bệnh phấn trắng hoa hồng','Lớp bột trắng phủ lá non, chồi và nụ làm lá quăn','disease','50% 50%'],['Bệnh gỉ sắt hoa hồng','Ổ bào tử vàng cam ở mặt dưới lá, lá vàng rụng','disease','50% 50%']]
};
const cropNames = {rice:'Lúa',tea:'Chè',lychee:'Vải',cucumber:'Dưa chuột',durian:'Sầu riêng',citrus:'Cam, quýt',coffee:'Cà phê',dragonfruit:'Thanh long',tomato:'Cà chua',crucifer:'Cây hoa thập tự',onion:'Cây hành',rose:'Hoa hồng'};
const libraryPhotos = {
  'Sâu cuốn lá nhỏ':'assets/pests/rice-leaf-folder-larva.jpg',
  'Rầy nâu':'assets/pests/brown-planthopper.jpg',
  'Sâu đục thân lúa':'assets/pests/rice-stem-borer-inside-rice-v2.png',
  'Đạo ôn':'assets/pests/rice-blast.jpg',
  'Đen lép hạt':'assets/pests/rice-grain-discoloration.webp',
  'Bệnh khô vằn lúa':'assets/pests/rice-sheath-blight-v1.webp',
  'Bệnh bạc lá lúa':'assets/pests/rice-bacterial-leaf-blight-v1.webp',
  'Bệnh đốm nâu lúa':'assets/pests/rice-brown-spot-v1.webp',
  'Bọ xít muỗi':'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Tea_Mosquito_Bug_%28Helopeltis_Theivora%29_%2835811112746%29.jpg/500px-Tea_Mosquito_Bug_%28Helopeltis_Theivora%29_%2835811112746%29.jpg?utm_source=commons.wikimedia.org',
  'Bọ trĩ':'assets/pests/thrips.jpg',
  'Rầy xanh':'assets/pests/tea-green-leafhopper.webp',
  'Thán thư chè':'assets/pests/tea-anthracnose.webp',
  'Phồng rộp lá chè':'assets/pests/tea-blister-blight.webp',
  'Nhện đỏ hại chè':'assets/pests/tea-red-spider-mite-v1.webp',
  'Sâu đo hại chè':'assets/pests/tea-looper-v1.webp',
  'Bệnh đốm xám chè':'assets/pests/tea-gray-blight-v1.webp',
  'Bọ xít':'assets/pests/litchi-stink-bug.webp',
  'Sâu đo':'assets/pests/geometer-caterpillar.webp',
  'Sâu que':'assets/pests/litchi-stick-caterpillar.webp',
  'Thán thư vải':'assets/pests/litchi-anthracnose.webp',
  'Sương mai vải':'assets/pests/litchi-downy-blight.webp',
  'Rệp mềm':'assets/pests/aphid.jpg',
  'Sương mai':'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Downy_mildew_on_leaves_of_Cucumis_sativus.jpg/500px-Downy_mildew_on_leaves_of_Cucumis_sativus.jpg?utm_source=commons.wikimedia.org',
  'Bọ phấn trắng dưa chuột':'assets/pests/cucumber-whitefly-v1.webp',
  'Ruồi đục lá dưa chuột':'assets/pests/cucumber-leafminer-v1.webp',
  'Ruồi đục quả dưa chuột':'assets/pests/cucumber-fruit-fly-v1.webp',
  'Bệnh phấn trắng dưa chuột':'assets/pests/cucumber-powdery-mildew-v1.webp',
  'Bệnh thán thư dưa chuột':'assets/pests/cucumber-anthracnose-v1.webp',
  'Rệp sáp':'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg/500px-Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg?utm_source=commons.wikimedia.org',
  'Phytophthora':'assets/pests/durian-phytophthora.webp',
  'Bệnh vàng lá thối rễ':'assets/pests/durian-yellow-leaf-root-rot.webp',
  'Bệnh nứt thân xì mủ':'assets/pests/durian-stem-canker-gummosis.webp',
  'Bệnh cháy lá chết ngọn':'assets/pests/durian-leaf-blight-dieback.webp',
  'Bệnh thán thư sầu riêng':'assets/pests/durian-anthracnose.webp',
  'Bệnh thối trái sầu riêng':'assets/pests/durian-fruit-rot.webp',
  'Rầy chổng cánh':'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Asian_citrus_psyllid_%28Diaphorina_citri%29_on_Citrus_%C3%97_aurantiifolia.jpg/500px-Asian_citrus_psyllid_%28Diaphorina_citri%29_on_Citrus_%C3%97_aurantiifolia.jpg?utm_source=commons.wikimedia.org',
  'Loét vi khuẩn':'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Citrus_canker_on_foliage.jpg/500px-Citrus_canker_on_foliage.jpg?utm_source=commons.wikimedia.org',
  'Sâu vẽ bùa cam quýt':'assets/pests/citrus-leaf-miner.webp',
  'Nhện đỏ, nhện vàng cam quýt':'assets/pests/citrus-red-yellow-mites.webp',
  'Rệp sáp và rệp vảy cam quýt':'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg/500px-Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg?utm_source=commons.wikimedia.org',
  'Sâu đục thân, cành và quả cam quýt':'assets/pests/citrus-trunk-fruit-borer.webp',
  'Bệnh vàng lá gân xanh':'assets/pests/citrus-greening.webp',
  'Bệnh Tristeza':'assets/pests/citrus-tristeza.webp',
  'Bệnh thối gốc, chảy mủ cam quýt':'assets/pests/citrus-foot-rot-gummosis.webp',
  'Bệnh ghẻ và loét cam quýt':'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Citrus_canker_on_foliage.jpg/500px-Citrus_canker_on_foliage.jpg?utm_source=commons.wikimedia.org',
  'Bệnh thán thư cam quýt':'assets/pests/citrus-anthracnose.webp',
  'Thán thư':'assets/pests/coffee-anthracnose.webp'
  ,'Rệp sáp và rệp vảy cà phê':'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg/500px-Long-fringed_Astelia_Mealybug_%28Rastrococcus_asteliae%29.jpg?utm_source=commons.wikimedia.org'
  ,'Mọt đục quả cà phê':'assets/pests/coffee-berry-borer.webp'
  ,'Mọt đục cành, đục thân cà phê':'assets/pests/coffee-twig-stem-borer.webp'
  ,'Tuyến trùng hại rễ cà phê':'assets/pests/coffee-root-knot-nematode.webp'
  ,'Bệnh rỉ sắt cà phê':'assets/pests/coffee-leaf-rust.webp'
  ,'Bệnh thán thư cà phê':'assets/pests/coffee-anthracnose.webp'
  ,'Bệnh nấm hồng cà phê':'assets/pests/coffee-pink-disease.webp'
  ,'Rệp sáp thanh long':'assets/pests/dragonfruit-mealybug.webp','Ruồi đục quả thanh long':'assets/pests/dragonfruit-fruit-fly.webp','Ốc sên hại thanh long':'assets/pests/dragonfruit-snails.webp','Bệnh thán thư thanh long':'assets/pests/dragonfruit-anthracnose.webp','Bệnh đốm nâu thanh long':'assets/pests/dragonfruit-brown-spot.webp','Bệnh thối cành, thối quả thanh long':'assets/pests/dragonfruit-soft-rot.webp'
  ,'Bọ phấn trắng cà chua':'assets/pests/tomato-whitefly.webp','Sâu vẽ bùa cà chua':'assets/pests/tomato-leafminer.webp','Sâu đục quả cà chua':'assets/pests/tomato-fruit-borer.webp','Bệnh mốc sương cà chua':'assets/pests/tomato-late-blight.webp','Bệnh héo xanh vi khuẩn cà chua':'assets/pests/tomato-bacterial-wilt.webp','Bệnh xoăn vàng lá cà chua':'assets/pests/tomato-yellow-leaf-curl.webp'
  ,'Sâu tơ hại rau':'assets/pests/crucifer-diamondback-moth.webp','Bọ nhảy hại rau':'assets/pests/crucifer-flea-beetle.webp','Rệp xám hại rau':'assets/pests/crucifer-cabbage-aphid.webp','Bệnh thối đen cải bắp':'assets/pests/crucifer-black-rot.webp','Bệnh sưng rễ cây hoa thập tự':'assets/pests/crucifer-clubroot.webp','Bệnh sương mai rau họ cải':'assets/pests/crucifer-downy-mildew.webp'
  ,'Bọ trĩ hại hành':'assets/pests/onion-thrips.webp','Ruồi đục lá hành':'assets/pests/onion-leafminer.webp','Sâu xám hại hành':'assets/pests/onion-cutworm.webp','Bệnh đốm tím hành':'assets/pests/onion-purple-blotch.webp','Bệnh sương mai hành':'assets/pests/onion-downy-mildew.webp','Bệnh thối gốc củ hành':'assets/pests/onion-basal-rot.webp'
  ,'Bọ trĩ hại hoa hồng':'assets/pests/rose-thrips.webp','Rệp mềm hoa hồng':'assets/pests/rose-aphid.webp','Nhện đỏ hoa hồng':'assets/pests/rose-spider-mite.webp','Bệnh đốm đen hoa hồng':'assets/pests/rose-black-spot.webp','Bệnh phấn trắng hoa hồng':'assets/pests/rose-powdery-mildew.webp','Bệnh gỉ sắt hoa hồng':'assets/pests/rose-rust.webp'
};
const pestDetails = {
  'Sâu cuốn lá nhỏ':['Bướm hoạt động về đêm, đẻ trứng rải rác trên lá; sâu non thường trải qua 5 tuổi và phát triển mạnh trong ruộng xanh tốt, ẩm độ cao.','Sâu non nhả tơ cuốn dọc lá lúa, sống bên trong và cạo biểu bì làm lá thành vệt trắng; hại nặng làm giảm diện tích quang hợp.','Vệ sinh đồng ruộng, bón đạm cân đối, bảo vệ thiên địch và thăm đồng để xử lý khi sâu tuổi nhỏ đạt ngưỡng. Chỉ dùng thuốc đăng ký cho sâu cuốn lá trên lúa.'],
  'Rầy nâu':['Trứng được đẻ trong mô bẹ lá; rầy non và trưởng thành tập trung ở gốc lúa. Quần thể tăng nhanh trong ruộng rậm, bón thừa đạm và thời tiết nóng ẩm.','Chích hút nhựa ở bẹ, mật số cao gây vàng và cháy rầy; đồng thời có thể truyền virus vàng lùn, lùn xoắn lá.','Gieo sạ đồng loạt, mật độ hợp lý, bón phân cân đối, giữ thiên địch và kiểm tra sát gốc. Chỉ xử lý khi đạt ngưỡng, dùng thuốc đúng nhãn và tránh phun tràn lan.'],
  'Đạo ôn':['Nấm sinh nhiều bào tử trong điều kiện mát, ẩm, sương kéo dài; phát tán theo gió và nước. Ruộng bón thừa đạm, giống nhiễm dễ bùng phát.','Tạo vết hình thoi tâm xám trên lá; có thể hại đốt thân, cổ bông làm lép hạt hoặc gãy cổ bông.','Dùng giống khỏe, xử lý hạt, bón cân đối và tránh thừa đạm. Theo dõi thời tiết, loại bỏ nguồn bệnh và dùng thuốc đăng ký ở giai đoạn sớm theo đúng nhãn.'],
  'Sâu đục thân lúa':['Bướm đẻ trứng thành ổ trên lá; sâu non nở ra bò xuống bẹ rồi đục vào thân. Nhiều lứa có thể nối tiếp trong vụ, thường tăng sau các đợt bướm rộ.','Giai đoạn đẻ nhánh gây dảnh héo; giai đoạn làm đòng đến trỗ gây bông bạc, hạt lép. Trên thân thường có lỗ đục và phân sâu.','Vệ sinh gốc rạ, gieo cấy đồng loạt, bón đạm cân đối và theo dõi bướm, ổ trứng. Bảo vệ thiên địch; chỉ xử lý bằng thuốc đăng ký khi sâu non mới nở, trước khi chui vào thân.'],
  'Đen lép hạt':['Bệnh do một phức hợp nấm và vi khuẩn liên quan, dễ phát triển khi trỗ gặp mưa ẩm, nhiệt độ cao, ruộng rậm hoặc cây bị sâu bệnh làm tổn thương.','Vỏ trấu xuất hiện chấm hoặc mảng nâu đen; hạt lép, lửng, gạo biến màu và giảm tỷ lệ nảy mầm cũng như phẩm chất.','Dùng giống sạch, xử lý hạt giống, gieo cấy đúng thời vụ, bón cân đối và quản lý tốt sâu bệnh ở giai đoạn làm đòng–trỗ. Giữ ruộng thông thoáng và dùng sản phẩm có đăng ký theo dự báo, đúng nhãn.'],
  'Bệnh khô vằn lúa':['Nấm Rhizoctonia solani tồn tại trong đất và tàn dư, phát triển mạnh ở ruộng rậm, bón nhiều đạm, nhiệt độ và ẩm độ cao. Hạch nấm nổi theo nước rồi bám vào bẹ lúa.','Vết bệnh ban đầu hình bầu dục xanh xám ở bẹ sát mặt nước, sau có viền nâu và lan lên lá. Bệnh nặng làm bẹ, lá khô, thân yếu và hạt lép.','Gieo cấy mật độ hợp lý, bón đạm cân đối, vệ sinh tàn dư và điều tiết nước. Theo dõi từ đẻ nhánh đến làm đòng; dùng thuốc có đăng ký khi bệnh mới xuất hiện và luân phiên nhóm cơ chế.'],
  'Bệnh bạc lá lúa':['Vi khuẩn Xanthomonas oryzae pv. oryzae xâm nhập qua thủy khổng và vết thương, lan theo mưa gió, nước tưới và cây giống. Bệnh thường tăng sau mưa bão hoặc bón thừa đạm.','Vết bệnh bắt đầu từ chóp hoặc mép lá, màu vàng úa rồi trắng bạc, rìa gợn sóng. Lá khô sớm làm giảm quang hợp và tỷ lệ chắc hạt.','Dùng giống chống chịu, xử lý hạt, bón cân đối và tránh làm lá tổn thương. Không bón thêm đạm khi bệnh phát sinh; quản lý nước, vệ sinh ruộng và chỉ dùng sản phẩm có đăng ký đúng hướng dẫn.'],
  'Bệnh đốm nâu lúa':['Nấm Bipolaris oryzae tồn tại trên hạt giống và tàn dư; bệnh dễ nặng khi cây thiếu dinh dưỡng, đất xấu, khô hạn xen ẩm hoặc hạt giống mang mầm bệnh.','Lá xuất hiện nhiều đốm bầu dục nâu có tâm xám và quầng vàng; bệnh có thể hại bẹ, hạt, làm lá khô và giảm chất lượng gạo.','Dùng hạt giống sạch, xử lý hạt, cải tạo đất và bón dinh dưỡng cân đối, nhất là kali và silic. Vệ sinh tàn dư, theo dõi ruộng suy yếu và dùng thuốc đăng ký khi cần.'],
  'Bọ xít muỗi':['Thành trùng và ấu trùng ưa tán chè non, hoạt động mạnh sáng sớm hoặc chiều mát; mật số thường tăng trong điều kiện ẩm và tán rậm.','Chích hút búp và lá non tạo chấm thâm, mô quanh vết chích khô đen; búp biến dạng, giảm năng suất và chất lượng chè.','Tỉa tán thông thoáng, thu hái đúng lứa, vệ sinh cỏ ký chủ và bảo vệ thiên địch. Theo dõi búp non, chỉ dùng thuốc được đăng ký khi mật số vượt ngưỡng.'],
  'Bọ trĩ':['Cơ thể rất nhỏ, sống kín trong búp, hoa hoặc mặt dưới lá; vòng đời ngắn nên tăng mật số nhanh khi khô nóng.','Chích hút làm lá non xoăn, bạc hoặc hóa đồng; trên hoa và quả non gây sẹo, giảm chất lượng thương phẩm.','Vệ sinh vườn, tưới đủ ẩm, dùng bẫy dính và bảo vệ thiên địch. Luân phiên hoạt chất khác nhóm cơ chế, phun đúng vị trí cư trú và đúng nhãn.'],
  'Thán thư chè':['Nấm tồn tại trên lá, cành bệnh và phát tán nhờ mưa; phát triển thuận lợi khi tán ẩm, mưa kéo dài và cây suy yếu.','Vết nâu từ mép hoặc chóp lá lan rộng, có thể xuất hiện chấm đen; lá khô rụng, cành non suy giảm.','Thu gom lá bệnh, tỉa tán thoáng, bón cân đối và hạn chế làm lá ướt kéo dài. Sử dụng thuốc trừ bệnh có đăng ký ở giai đoạn sớm.'],
  'Rầy xanh':['Trứng được đẻ trong mô non; rầy non và trưởng thành sống ở mặt dưới lá, di chuyển nhanh và phát triển mạnh trong lứa chè non, thời tiết khô ấm.','Chích hút làm búp chậm lớn, mép lá cong xuống rồi cháy vàng hoặc nâu; mật số cao làm giảm năng suất và chất lượng búp.','Thu hái đúng lứa, tỉa tán thông thoáng, quản lý cỏ ký chủ và bảo vệ thiên địch. Theo dõi mặt dưới lá non, chỉ xử lý bằng thuốc có đăng ký khi mật số đạt ngưỡng.'],
  'Phồng rộp lá chè':['Nấm phát triển thuận lợi trong điều kiện mát, ẩm, sương mù và tán chè rậm; bào tử phát tán theo gió, mưa và xâm nhiễm lá non.','Ban đầu có chấm trong dầu, sau đó mặt trên lá phồng lên; mặt dưới xuất hiện lớp bào tử trắng. Bệnh nặng làm lá biến dạng, khô và giảm búp.','Tỉa tán, làm cỏ và thoát ẩm; thu hái, tiêu hủy lá bệnh sớm, bón phân cân đối. Theo dõi thời tiết và dùng thuốc trừ bệnh có đăng ký ngay từ giai đoạn đầu.'],
  'Nhện đỏ hại chè':['Nhện sống chủ yếu ở mặt dưới lá, sinh sản nhanh trong thời tiết khô nóng và vườn nhiều bụi. Việc dùng thuốc phổ rộng liên tục có thể làm giảm thiên địch và khiến nhện bùng phát.','Nhện chích hút tạo chấm li ti, lá dần chuyển vàng đồng, mặt dưới có tơ mịn; hại nặng làm lá khô, rụng và búp chè phát triển kém.','Giữ ẩm hợp lý, giảm bụi, tỉa tán và bảo vệ nhện bắt mồi. Kiểm tra mặt dưới lá bằng kính lúp; chỉ dùng thuốc trừ nhện có đăng ký khi vượt ngưỡng và luân phiên cơ chế.'],
  'Sâu đo hại chè':['Bướm đẻ trứng trên lá; sâu non di chuyển kiểu co duỗi đặc trưng và ẩn trong tán. Sâu phát triển mạnh khi nhiều lá non và thời tiết ấm ẩm.','Sâu ăn khuyết mép, tạo lỗ thủng trên lá; mật số cao ăn trụi phiến chỉ còn gân, làm giảm mạnh diện tích quang hợp và sản lượng búp.','Thăm nương thường xuyên, thu bắt ổ sâu, làm sạch cỏ và bảo vệ thiên địch. Xử lý khi sâu tuổi nhỏ bằng biện pháp sinh học hoặc thuốc có đăng ký, tránh phun sát kỳ hái.'],
  'Bệnh đốm xám chè':['Nấm Pestalotiopsis thường xâm nhập qua mô già, vết thương hoặc cây suy yếu; phát tán theo mưa và phát triển mạnh khi tán ẩm, dinh dưỡng mất cân đối.','Lá có đốm tròn hoặc bất định, tâm xám trắng, viền nâu sẫm và nhiều chấm đen nhỏ. Vết liên kết làm lá cháy khô và rụng.','Tỉa tán thông thoáng, thu gom lá bệnh, tránh gây vết thương và bón cân đối. Giảm thời gian lá ướt; dùng thuốc trừ bệnh có đăng ký từ giai đoạn sớm và luân phiên cơ chế.'],
  'Bọ xít':['Trứng thường được đẻ thành ổ trên lá; bọ non và trưởng thành chích hút mạnh từ thời kỳ ra lộc, ra hoa đến quả non. Chúng có thể trú trên tán cây và cây ký chủ quanh vườn.','Vết chích làm chồi héo, hoa và quả non rụng; trên quả lớn có thể tạo vết thâm, chai cứng, ảnh hưởng mẫu mã và năng suất.','Vệ sinh vườn, phát quang cây ký chủ, thu gom ổ trứng và bắt bọ vào sáng sớm. Bảo vệ thiên địch; theo dõi tán cây và dùng thuốc đăng ký đúng thời điểm khi mật số tăng.'],
  'Sâu đo':['Bướm hoạt động ban đêm; sâu non có cách di chuyển co–duỗi như đo chiều dài cành. Sâu phát triển nhanh trong các đợt lộc non.','Sâu non ăn khuyết mép lá, lá non và đôi khi cả chùm hoa; mật số cao có thể làm trơ cành, giảm quang hợp và ảnh hưởng đậu quả.','Tỉa tán, vệ sinh vườn và kiểm tra lộc non; bắt sâu, dùng bẫy đèn hợp lý và bảo vệ thiên địch. Nếu cần xử lý, ưu tiên khi sâu còn nhỏ và dùng thuốc đúng nhãn.'],
  'Sâu que':['Sâu có thân dài, màu sắc và tư thế giống cành nhỏ nên khó phát hiện; thường hoạt động về đêm và ẩn trên cành vào ban ngày.','Ăn lá, lộc non và chùm hoa; khi mật số cao có thể làm trụi lá từng cành, cây suy và giảm khả năng nuôi quả.','Thăm vườn vào sáng sớm hoặc chiều tối, rung cành kiểm tra, tỉa tán và thu gom sâu. Bảo vệ thiên địch; chỉ dùng thuốc có đăng ký khi cần thiết, xử lý lúc sâu tuổi nhỏ.'],
  'Thán thư vải':['Nấm tồn tại trên cành, lá và quả bệnh; bào tử phát tán mạnh theo mưa, nhất là khi vườn ẩm, tán rậm và quả đang phát triển.','Gây đốm nâu đen trên lá, khô chùm hoa và vết lõm sẫm trên quả; bệnh có thể tiếp tục phát triển sau thu hoạch làm thối quả.','Tỉa tán thông thoáng, thu gom nguồn bệnh, quản lý dinh dưỡng cân đối và tránh làm ướt tán kéo dài. Phòng sớm ở giai đoạn nguy cơ bằng thuốc có đăng ký, luân phiên nhóm cơ chế.'],
  'Sương mai vải':['Tác nhân Phytophthora phát triển mạnh trong điều kiện mưa ẩm, sương nhiều và tán quả bí; bào tử lan theo nước và gió.','Trên quả xuất hiện vùng nâu, ẩm rồi phủ lớp mốc trắng; quả nhanh thối và rụng. Hoa, chùm quả và lộc non cũng có thể bị cháy.','Tỉa tán, thoát nước, vệ sinh chùm quả bệnh và thu hoạch đúng độ chín. Theo dõi thời tiết, phòng từ sớm bằng sản phẩm có đăng ký và luân phiên cơ chế để hạn chế kháng.'],
  'Rệp mềm':['Sinh sản nhanh, nhiều loài đẻ con không qua giao phối; tập trung thành cụm ở đọt và mặt dưới lá, phát triển mạnh khi thời tiết mát khô.','Chích hút làm lá quăn, cây còi; tiết mật ngọt gây nấm bồ hóng và có thể truyền virus.','Loại bỏ ổ rệp, quản lý cỏ ký chủ, dùng vòi nước hoặc biện pháp sinh học, bảo vệ bọ rùa và ong ký sinh. Khi cần, chọn thuốc lưu dẫn có đăng ký.'],
  'Sương mai':['Tác nhân tạo bào tử mạnh khi lá ướt lâu, ẩm độ cao và nhiệt độ mát; lan nhanh qua nước mưa, gió và tàn dư bệnh.','Vết vàng góc cạnh bị giới hạn bởi gân lá; mặt dưới có lớp mốc, lá cháy và giảm quang hợp.','Luân canh, làm giàn thông thoáng, tưới gốc vào buổi sáng, loại bỏ lá bệnh. Phòng sớm bằng sản phẩm đăng ký và luân phiên nhóm cơ chế.'],
  'Bọ phấn trắng dưa chuột':['Bọ phấn trưởng thành đẻ trứng ở mặt dưới lá; ấu trùng bám cố định và chích hút. Quần thể tăng nhanh trong nhà màng, thời tiết nóng khô và còn có thể truyền virus.','Lá xuất hiện chấm vàng, còi và rụng sớm; mật ngọt làm phát triển nấm bồ hóng. Khi rung dây, bọ trưởng thành trắng nhỏ bay lên thành đám.','Vệ sinh cỏ ký chủ, dùng lưới chắn, bẫy dính vàng và bảo vệ thiên địch. Kiểm tra mặt dưới lá, xử lý sớm bằng sản phẩm có đăng ký và luân phiên cơ chế để hạn chế kháng.'],
  'Ruồi đục lá dưa chuột':['Ruồi trưởng thành châm lá để ăn và đẻ trứng; dòi nở ra sống giữa hai lớp biểu bì. Nhiều thế hệ nối tiếp nhanh khi thời tiết ấm.','Dòi tạo đường hầm trắng ngoằn ngoèo, làm giảm diện tích quang hợp; lá bị nặng cháy khô và cây non sinh trưởng kém.','Thu gom lá bị nặng, vệ sinh cỏ ký chủ, dùng bẫy dính vàng và bảo vệ ong ký sinh. Nếu cần xử lý, chọn thuốc đăng ký khi dòi còn nhỏ và luân phiên nhóm hoạt chất.'],
  'Ruồi đục quả dưa chuột':['Ruồi cái châm vỏ quả non để đẻ trứng; dòi nở ra ăn phần thịt bên trong. Quả bệnh rơi xuống đất là nguồn giúp ruồi tiếp tục vòng đời.','Quả có chấm châm, chảy nhựa, biến dạng và mềm thối; khi bổ ra thấy dòi trắng cùng mô quả nhũn, quả thường rụng sớm.','Bao quả, thu gom quả rụng đem tiêu hủy, vệ sinh ruộng và dùng bẫy dẫn dụ theo hướng dẫn. Thu hoạch kịp thời; chỉ sử dụng bả hoặc thuốc có đăng ký và tuân thủ cách ly.'],
  'Bệnh phấn trắng dưa chuột':['Nấm phấn trắng phát tán bằng bào tử theo gió, phát triển nhanh khi ngày ấm, đêm mát và tán lá ẩm nhưng không cần nước tự do trên lá.','Mặt lá xuất hiện đốm bột trắng rồi lan rộng, lá vàng và khô sớm; cây suy, quả nhỏ và thời gian thu hoạch bị rút ngắn.','Trồng thoáng, tỉa lá già, bón cân đối và tránh thừa đạm. Loại bỏ lá bệnh nặng, phát hiện sớm và luân phiên thuốc có đăng ký khác nhóm cơ chế.'],
  'Bệnh thán thư dưa chuột':['Nấm Colletotrichum tồn tại trên hạt và tàn dư, bào tử bắn lan theo mưa hoặc nước tưới. Bệnh nặng trong điều kiện ấm, ẩm và lá ướt kéo dài.','Lá có vết nâu vàng bất định, mô giữa vết có thể rách; trên quả hình thành vết tròn lõm, sẫm màu và có khối bào tử hồng cam khi ẩm.','Dùng hạt sạch, luân canh, làm giàn thoáng và tưới gốc. Thu gom bộ phận bệnh, khử trùng dụng cụ; phòng trị sớm bằng sản phẩm có đăng ký và luân phiên nhóm FRAC.'],
  'Rệp sáp':['Rệp phủ sáp trắng, trú ở khe cuống, chùm quả, cành hoặc rễ; thường được kiến bảo vệ và phát tán qua cây giống, dụng cụ.','Chích hút làm cây suy, quả kém phát triển; mật ngọt tạo nấm bồ hóng và che phủ bề mặt lá, quả.','Kiểm soát kiến, tỉa cành thoáng, vệ sinh cây giống và bảo vệ thiên địch. Xử lý sớm khi ổ rệp còn nhỏ, bảo đảm thuốc tiếp xúc được vị trí ẩn nấp.'],
  'Phytophthora':['Mầm bệnh tồn tại trong đất và tàn dư, tạo bào tử di động theo nước; bùng phát khi mưa nhiều, úng và thoát nước kém.','Gây thối rễ, xì mủ thân cành và thối trái; mô bệnh nâu sẫm, ẩm, lan nhanh và có thể làm chết cây.','Làm mô cao, thoát nước tốt, tránh gây vết thương và không để trái chạm đất. Cạo bỏ mô bệnh đúng kỹ thuật, khử trùng dụng cụ và dùng thuốc đăng ký theo khuyến cáo.'],
  'Bệnh vàng lá thối rễ':['Bệnh thường liên quan đến nấm Phytophthora, Fusarium và có thể nặng hơn khi tuyến trùng gây tổn thương bộ rễ. Đất úng, bí chặt và mưa kéo dài làm bệnh phát triển nhanh.','Rễ tơ chuyển nâu đen, thối mềm và tuột vỏ nên cây hút nước, dinh dưỡng kém. Lá vàng từ từ, rụng dần, cây suy kiệt và có thể chết.','Khơi rãnh thoát nước, cải tạo đất và hạn chế làm tổn thương rễ. Loại bỏ rễ thối, xử lý nguồn bệnh và tuyến trùng theo kết quả chẩn đoán; chỉ dùng sản phẩm có đăng ký, đúng nhãn.'],
  'Bệnh nứt thân xì mủ':['Nấm Phytophthora palmivora tồn tại trong đất và mô bệnh, phát tán theo nước mưa. Bệnh dễ xâm nhập qua vết thương trên thân, cành trong điều kiện vườn ẩm và thoát nước kém.','Vỏ thân hoặc cành lớn xuất hiện vùng sẫm màu, nứt và rỉ nhựa nâu. Phần gỗ bên dưới hóa nâu; vết bệnh bao quanh cành có thể làm khô cành hoặc chết cây.','Giữ vườn thông thoáng, thoát nước tốt và tránh gây vết thương. Cạo bỏ mô bệnh đúng kỹ thuật, thu gom tiêu hủy, sát trùng dụng cụ và dùng thuốc đăng ký theo hướng dẫn chuyên môn.'],
  'Bệnh cháy lá chết ngọn':['Tác nhân bệnh phát triển thuận lợi khi mưa ẩm kéo dài, tán cây rậm và lá ướt lâu. Bào tử có thể lan theo nước mưa, gió và dụng cụ chăm sóc.','Đầu hoặc mép lá chuyển nâu rồi cháy lan vào trong; lá quăn, khô và rụng. Khi bệnh lan đến chồi non, phần ngọn khô đen và chết dần xuống cành.','Tỉa tán cho thoáng, thoát nước, hạn chế tưới làm ướt lá và cắt bỏ cành bệnh. Khử trùng dụng cụ; xác định đúng tác nhân trước khi dùng thuốc trừ bệnh có đăng ký.'],
  'Bệnh thán thư sầu riêng':['Nấm gây bệnh tồn tại trên lá, cành và tàn dư; bào tử lan mạnh trong mưa ẩm. Tán rậm, cây suy yếu và mô non làm nguy cơ bệnh tăng cao.','Lá có các đốm nâu, thường thấy vòng tròn đồng tâm và quầng vàng; vết bệnh có thể liên kết làm cháy lá. Bệnh còn có thể gây khô hoa và thối trái khi ẩm ướt.','Cắt bỏ bộ phận bệnh, tỉa tán thông thoáng, thu gom tàn dư và bón phân cân đối. Theo dõi từ khi ra đọt, ra hoa; dùng thuốc có đăng ký và luân phiên nhóm cơ chế khi cần.'],
  'Bệnh thối trái sầu riêng':['Phytophthora phát triển và phát tán rất nhanh theo nước trong mùa mưa, đặc biệt khi vườn ẩm, trái gần mặt đất hoặc vỏ trái bị xây xát.','Trên vỏ trái xuất hiện mảng úng nước màu nâu, sau chuyển nâu đen và thối nhũn; vết bệnh lan nhanh, có thể có tơ nấm trắng và làm rụng trái trước thu hoạch.','Tạo tán thoáng, thoát nước, kê hoặc treo trái tránh đất và loại bỏ trái bệnh khỏi vườn. Hạn chế làm xây xát; phòng sớm bằng sản phẩm có đăng ký, đúng nhãn và luân phiên cơ chế.'],
  'Rầy chổng cánh':['Trưởng thành đẻ trứng trên đọt non; ấu trùng sống tập trung trên chồi. Mật số tăng theo các đợt ra lộc và chúng là môi giới truyền bệnh greening.','Chích hút làm đọt cong, lá biến dạng; nguy hiểm nhất là truyền vi khuẩn gây vàng lá gân xanh.','Dùng cây giống sạch bệnh, quản lý cây ký chủ, tỉa bỏ cây bệnh và theo dõi đồng loạt các đợt lộc. Bảo vệ thiên địch, xử lý rầy trên đọt non theo đúng nhãn.'],
  'Loét vi khuẩn':['Vi khuẩn xâm nhập qua khí khổng và vết thương, phát tán bởi mưa gió, dụng cụ và cây giống; nặng hơn trong mùa mưa bão.','Vết sần nâu có quầng vàng trên lá, cành và quả; gây rụng lá, giảm phẩm chất và là nguồn lây lan.','Dùng giống sạch, chắn gió, tỉa tiêu hủy cành bệnh, khử trùng dụng cụ và hạn chế gây xây xát. Áp dụng sản phẩm có đăng ký theo hướng dẫn địa phương.'],
  'Sâu vẽ bùa cam quýt':['Bướm nhỏ đẻ trứng trên lá non; sâu non nở ra đục ngay dưới lớp biểu bì. Mật số thường tăng mạnh theo các đợt lộc non.','Đường đục ngoằn ngoèo màu trắng bạc làm lá quăn, biến dạng và giảm quang hợp; vết thương còn tạo cửa ngõ cho vi khuẩn gây bệnh loét.','Tỉa cành cho ra lộc tập trung, chăm cây khỏe và bảo vệ ong ký sinh. Theo dõi lá non, chỉ xử lý bằng sản phẩm có đăng ký khi sâu còn nhỏ và chưa đục sâu.'],
  'Nhện đỏ, nhện vàng cam quýt':['Nhện có kích thước rất nhỏ, sống ở mặt dưới lá, trên hoa và vỏ trái. Quần thể tăng nhanh trong thời tiết khô nóng, vườn nhiều bụi và dùng thuốc phổ rộng kéo dài.','Chích hút tạo chấm vàng li ti, làm lá cằn cỗi; vỏ quả bị rám, sần như da cá nhám, giảm mẫu mã và có thể rụng khi bị hại nặng.','Giữ ẩm hợp lý, giảm bụi, tỉa tán và bảo vệ nhện bắt mồi. Kiểm tra bằng kính lúp; khi vượt ngưỡng, dùng thuốc trừ nhện có đăng ký và luân phiên cơ chế tác động.'],
  'Rệp sáp và rệp vảy cam quýt':['Rệp bám thành cụm ở bẹ lá, cành, cuống và quả; thường được kiến bảo vệ. Chúng phát tán qua cây giống, dụng cụ và các bộ phận cây tiếp xúc nhau.','Chích hút làm lá, quả suy yếu và rụng; mật ngọt tạo lớp nấm bồ hóng đen, cản quang hợp và làm giảm chất lượng quả.','Tỉa tán, kiểm soát kiến, vệ sinh cây giống và bảo vệ thiên địch. Xử lý sớm ổ rệp, bảo đảm sản phẩm có đăng ký tiếp xúc được vị trí ẩn dưới lớp sáp.'],
  'Sâu đục thân, cành và quả cam quýt':['Ấu trùng hoặc mọt đục qua vỏ vào phần gỗ thân, cành hay mô quả. Cây suy yếu, cành tổn thương và vườn ít được vệ sinh thường dễ bị tấn công.','Lỗ đục có phân gỗ hoặc mùn cưa; đường hầm làm cành héo khô, dễ gãy. Trên quả, lỗ đục làm quả rụng non hoặc thối tiếp phát.','Cắt bỏ cành bị đục xuống dưới đường hầm và tiêu hủy; bắt sâu, vệ sinh vườn, quét bảo vệ thân đúng kỹ thuật. Theo dõi lỗ mới và dùng biện pháp có đăng ký theo khuyến cáo địa phương.'],
  'Bệnh vàng lá gân xanh':['Bệnh do vi khuẩn Candidatus Liberibacter asiaticus, chủ yếu được truyền bởi rầy chổng cánh và cây giống nhiễm bệnh. Hiện chưa có biện pháp chữa khỏi cây đã nhiễm.','Lá vàng loang lổ không đối xứng nhưng gân còn xanh; chồi mọc dựng, cây còi. Quả nhỏ, méo, chín lệch màu, hạt lép và có vị đắng.','Dùng cây giống sạch bệnh, kiểm soát rầy đồng loạt khi cây ra lộc và loại bỏ sớm cây xác định nhiễm bệnh. Quản lý cây ký chủ, vệ sinh dụng cụ và không nhân giống từ cây nghi bệnh.'],
  'Bệnh Tristeza':['Virus Citrus tristeza virus được truyền chủ yếu qua rầy mềm và mắt ghép, cây giống nhiễm. Mức độ bệnh phụ thuộc chủng virus, giống và tổ hợp gốc ghép.','Cây sinh trưởng kém, lá vàng, tán thưa và suy kiệt nhanh; một số trường hợp có lõm gỗ trên thân, cành, quả nhỏ và giảm năng suất.','Dùng vật liệu nhân giống sạch virus, gốc ghép chống chịu phù hợp và kiểm soát rầy mềm. Loại bỏ cây bệnh nặng, khử trùng dụng cụ ghép và không lấy mắt ghép từ vườn nhiễm.'],
  'Bệnh thối gốc, chảy mủ cam quýt':['Nấm Phytophthora sống trong đất ẩm, phát tán theo nước và xâm nhập qua vết thương ở gốc, rễ hoặc thân. Đất úng và cổ rễ bị lấp sâu làm bệnh nặng hơn.','Vỏ gốc thối nâu, nứt và chảy nhựa; phần gỗ bên dưới đổi màu. Rễ hư làm lá vàng, rụng, cây suy và có thể chết nếu vết bệnh bao quanh gốc.','Trồng cao, để cổ rễ thông thoáng, thoát nước tốt và tránh gây vết thương. Cạo xử lý mô bệnh đúng kỹ thuật, khử trùng dụng cụ và dùng sản phẩm có đăng ký theo hướng dẫn.'],
  'Bệnh ghẻ và loét cam quýt':['Bệnh ghẻ thường do nấm, còn bệnh loét do vi khuẩn; cả hai phát triển mạnh trên mô non trong điều kiện mưa ẩm. Mưa gió và vết thương giúp bệnh loét lan nhanh.','Ghẻ tạo mụn sần, sẹo méo trên lá và quả; loét tạo vết sần nâu có quầng vàng trên lá, cành và quả. Cả hai làm giảm mẫu mã và có thể gây rụng.','Dùng cây giống sạch, tỉa tán, chắn gió và tiêu hủy bộ phận bệnh. Hạn chế gây xây xát, khử trùng dụng cụ và dùng sản phẩm đăng ký phù hợp với đúng tác nhân.'],
  'Bệnh thán thư cam quýt':['Nấm Colletotrichum tồn tại trên cành, lá và quả bệnh; bào tử lan theo mưa. Bệnh thường tăng khi mưa ẩm kéo dài và cây suy yếu.','Gây khô cành, cháy lá, rụng hoa; trên quả xuất hiện vết nâu sẫm, lõm, có thể mang chấm bào tử màu hồng cam và lan thành thối quả.','Tỉa bỏ cành bệnh, thu gom quả hỏng, làm tán thông thoáng và bón phân cân đối. Theo dõi mùa mưa, dùng thuốc có đăng ký và luân phiên nhóm cơ chế khi cần.'],
  'Thán thư':['Nấm tồn tại trên cành, lá, quả bệnh; bào tử phát tán theo mưa và phát triển mạnh khi ẩm cao, cây mang nhiều quả hoặc suy yếu.','Gây đốm lá, khô cành và vết lõm sẫm trên quả; có thể làm rụng quả non và khô chùm quả.','Tỉa cành thông thoáng, thu gom nguồn bệnh, dinh dưỡng cân đối và tránh tưới ướt tán. Phòng ở thời kỳ nguy cơ và luân phiên thuốc đăng ký khác nhóm FRAC.']
  ,'Rệp sáp và rệp vảy cà phê':['Rệp sống thành cụm ở búp, lá non, cành, chùm quả hoặc vùng rễ; thường được kiến bảo vệ và phát tán qua cây giống, dụng cụ chăm sóc.','Chích hút nhựa làm cây còi cọc, quả non rụng; dịch mật tạo điều kiện cho nấm bồ hóng phát triển, che phủ lá và quả.','Tỉa cành thông thoáng, kiểm soát kiến, làm sạch cây giống và bảo vệ thiên địch. Xử lý sớm ổ rệp, bảo đảm thuốc có đăng ký tiếp xúc được vị trí rệp ẩn nấp.']
  ,'Mọt đục quả cà phê':['Mọt cái Hypothenemus hampei khoét lỗ nhỏ vào quả rồi sinh sản trong hạt. Mọt có thể tồn tại trong quả khô còn trên cây hoặc rơi dưới đất giữa hai vụ.','Hạt bị đục thành đường hầm, chứa phân mọt và ấu trùng; quả non có thể rụng, quả già cho nhân lép, giảm khối lượng và chất lượng sau thu hoạch.','Thu hoạch tập trung, hái vét quả còn sót và thu gom quả rụng để cắt nguồn lưu tồn. Theo dõi lỗ đục, dùng bẫy và biện pháp sinh học; chỉ dùng thuốc có đăng ký đúng thời điểm mọt chưa vào sâu trong hạt.']
  ,'Mọt đục cành, đục thân cà phê':['Mọt trưởng thành đục lỗ vào cành hoặc thân để tạo đường hầm và nuôi nấm cộng sinh làm thức ăn. Cây suy, vườn rậm và cành bị tổn thương dễ bị tấn công.','Miệng lỗ thường có mùn cưa hoặc dịch; phần cành phía trên héo, lá khô nhưng còn treo. Đường đục làm yếu cành, dễ gãy và có thể khiến cây chết chậm.','Cắt cành bị đục xuống dưới đường hầm rồi mang ra khỏi vườn tiêu hủy; tỉa tán, bón cân đối và giữ cây khỏe. Theo dõi lỗ mới, xử lý bằng biện pháp và sản phẩm có đăng ký theo khuyến cáo địa phương.']
  ,'Tuyến trùng hại rễ cà phê':['Tuyến trùng ký sinh trong hoặc ngoài rễ, sinh sản mạnh ở đất ẩm và vườn trồng liên tục. Chúng gây vết thương, tạo điều kiện cho nấm đất xâm nhập làm thối rễ.','Rễ tơ giảm, có nốt sần hoặc vùng hoại tử nâu đen; cây hút nước và dinh dưỡng kém nên lá vàng, sinh trưởng yếu, héo khi nắng và giảm năng suất.','Dùng cây giống sạch, cải tạo đất bằng hữu cơ hoai mục, tăng thoát nước và hạn chế mang đất nhiễm sang khu khác. Cần xét nghiệm rễ/đất để xác định; dùng chế phẩm hoặc thuốc có đăng ký đúng hướng dẫn.']
  ,'Bệnh rỉ sắt cà phê':['Nấm Hemileia vastatrix phát tán bằng bào tử theo gió và mưa; phát triển thuận lợi khi lá ướt lâu, ẩm độ cao và tán cây rậm.','Mặt trên lá có đốm vàng nhạt, mặt dưới hình thành lớp bột vàng cam đặc trưng. Vết bệnh liên kết làm lá khô cháy, rụng sớm và cây suy kiệt.','Dùng giống phù hợp, tỉa tán, điều chỉnh cây che bóng và bón phân cân đối. Thu gom lá bệnh nặng, theo dõi đầu mùa mưa và dùng thuốc có đăng ký, luân phiên nhóm cơ chế khi cần.']
  ,'Bệnh thán thư cà phê':['Nấm Colletotrichum tồn tại trên cành, lá và quả bệnh; bào tử lan theo mưa. Bệnh thường nặng khi vườn ẩm, cây mang nhiều quả hoặc bị suy dinh dưỡng.','Trên lá và cành xuất hiện vết nâu đen, có thể gây khô cành. Quả có vết thâm tròn, lõm dần, lan thành mảng đen làm quả khô và rụng.','Tỉa cành thông thoáng, thu gom quả và cành bệnh, bón phân cân đối và tránh làm tán ướt kéo dài. Phòng ở giai đoạn nguy cơ bằng thuốc có đăng ký, luân phiên nhóm cơ chế.']
  ,'Bệnh nấm hồng cà phê':['Nấm Corticium salmonicolor (tên hiện dùng Erythricium salmonicolor) phát triển mạnh trong mùa mưa, tán rậm và ẩm cao; lan từ cành bệnh sang mô khỏe.','Ban đầu có tơ nấm trắng mỏng, sau chuyển thành lớp mốc hồng trên vỏ cành. Vỏ nứt, phần cành phía trên héo, lá khô và cành có thể chết hoàn toàn.','Tỉa tán thông thoáng, cắt và tiêu hủy cành bệnh, khử trùng dụng cụ sau mỗi cây. Quét hoặc phun sản phẩm có đăng ký lên vùng bệnh và mô lân cận theo hướng dẫn chuyên môn.']
};
const genericDetails = {
  insect:['Côn trùng thường phát triển nhanh khi thức ăn non dồi dào và thời tiết thuận lợi; cần theo dõi đồng ruộng định kỳ để nhận biết sớm.','Chích hút hoặc ăn mô non làm giảm quang hợp, biến dạng bộ phận cây và tạo điều kiện cho tác nhân bệnh xâm nhập.','Vệ sinh đồng ruộng, canh tác cân đối, bảo vệ thiên địch và chỉ dùng thuốc có đăng ký khi mật số đạt ngưỡng. Luân phiên nhóm hoạt chất để hạn chế kháng.'],
  disease:['Tác nhân bệnh tồn tại trên cây, tàn dư hoặc trong đất và thường phát tán mạnh khi ẩm độ cao, mưa kéo dài.','Bệnh làm tổn thương lá, thân hoặc quả, giảm quang hợp và năng suất; triệu chứng có thể lan nhanh khi điều kiện thuận lợi.','Dùng giống sạch, vệ sinh vườn, tạo thông thoáng và quản lý nước tốt. Phát hiện sớm, dùng sản phẩm có đăng ký và luân phiên cơ chế tác động.']
};
const pestDetailModal = document.querySelector('#pestDetailModal');
function openPestDetail(crop, item) {
  const [name, symptom, atlas, pos] = item;
  const details = pestDetails[name] || genericDetails[atlas];
  const image = document.querySelector('#pestDetailImage');
  const exactPhoto = libraryPhotos[name];
  image.style.backgroundImage = exactPhoto ? `url("${exactPhoto}")` : 'none';
  image.style.backgroundSize = exactPhoto ? 'contain' : 'auto';
  image.style.backgroundPosition = 'center';
  image.classList.toggle('photo-pending', !exactPhoto);
  image.setAttribute('aria-label', name);
  document.querySelector('#pestDetailType').textContent = atlas === 'disease' ? 'Bệnh hại' : 'Sâu hại';
  document.querySelector('#pestDetailName').textContent = name;
  document.querySelector('#pestDetailCrop').textContent = `${cropNames[crop]} · Dấu hiệu: ${symptom}`;
  document.querySelector('#pestDetailGrowth').textContent = details[0];
  document.querySelector('#pestDetailDamage').textContent = details[1];
  document.querySelector('#pestDetailControl').textContent = details[2];
  const solution = getPestSolution(crop, name, atlas);
  document.querySelector('#pestDetailSolution').textContent = solution;
  renderSolutionProducts(solution);
  pestDetailModal.showModal();
}
function getPestSolution(crop, name, atlas) {
  const n = name.toLowerCase();
  const cropName = cropNames[crop];
  if (atlas === 'disease') {
    if (crop === 'rice' && n.includes('đạo ôn')) return 'Tricyclazole + Isoprothiolane + Hexaconazole (Nofada 822WP) — đúng nhãn đạo ôn trên lúa; cách ly 14 ngày.';
    if (crop === 'coffee' && n.includes('thán thư')) return 'Fenoxanil + Kresoxim-methyl (Masterone 26SC) — đúng nhãn thán thư trên cà phê; cách ly 10 ngày.';
    if (crop === 'dragonfruit' && n.includes('thán thư')) return 'Mancozeb (Unizeb M-45 80WP) — đúng nhãn thán thư trên thanh long; đối chiếu liều và cách ly trên nhãn.';
    if (crop === 'rose' && n.includes('gỉ sắt')) return 'Metiram + Pyraclostrobin (Rhett 60WG) có dữ liệu đăng ký trên hoa cúc, không mặc nhiên áp dụng cho hoa hồng; phải đối chiếu nhãn.';
    return `Mancozeb (Unizeb M-45 80WP) hoặc Metiram + Pyraclostrobin (Rhett 60WG) — tham khảo nhóm bệnh nấm cho ${cropName}; phải xác nhận đúng đăng ký trên nhãn.`;
  }
  if (n.includes('bọ trĩ') || n.includes('rệp') || n.includes('bọ phấn') || n.includes('rầy')) return `Acetamiprid + Flonicamid (Cetamiusavb 35WG), Clothianidin (SV-Stellar 30SC) hoặc Imidacloprid (IMITADO 350SC) — ưu tiên nhóm chích hút; chỉ dùng cho ${cropName} khi nhãn ghi đúng đối tượng và cây trồng.`;
  if (n.includes('nhện') || n.includes('ruồi') || n.includes('ốc') || n.includes('tuyến trùng') || n.includes('mọt')) return `Chưa có dữ liệu nhãn xác nhận của Trường Lâm cho đối tượng này trên ${cropName}; ưu tiên biện pháp canh tác/bẫy và liên hệ chuyên viên để đối chiếu nhãn.`;
  return `Chlorantraniliprole (Pitako USA 18.5SC), Chlorantraniliprole + Chlorfenapyr (Sharking 25SC), Chlorantraniliprole + Indoxacarb (SAMTAKO 20SC) hoặc Emamectin benzoate + Matrine (Techtimex 50WG) — nhóm sâu non ăn lá; chỉ dùng cho ${cropName} khi nhãn ghi đúng đối tượng.`;
}
const solutionProductImages = {
  'Pitako USA 18.5SC':'assets/pitako-usa-18-5sc-cutout-v2.lossless.webp',
  'Sharking 25SC':'assets/sharking-25sc-cutout-v2.lossless.webp',
  'SAMTAKO 20SC':'assets/samtako-20sc.jpg',
  'Techtimex 50WG':'assets/techtimex-50wg-photo-v2.jpg',
  'Cetamiusavb 35WG':'assets/cetamiusavb-35wg.jpg',
  'SV-Stellar 30SC':'assets/sv-stellar-30sc.jpg',
  'IMITADO 350SC':'assets/mitado-350sc.jpg',
  'Rocky 150SC':'assets/rocky-150sc-packaging-v5.webp',
  'Unizeb M-45 80WP':'assets/unizeb-m45-80wp.jpg',
  'Rhett 60WG':'assets/rhett-60wg-cutout-v2.webp',
  'Masterone 26SC':'assets/masterone-26sc-mockup-v2.lossless.webp',
  'Nofada 822WP':'assets/nofada-822wp-mockup-v2.lossless.webp',
  'Matsu Power 12SC':'assets/matsu-power-12sc-photo-v2.jpg'
};
function renderSolutionProducts(solution) {
  const box = document.querySelector('#pestSolutionProducts');
  if (!box) return;
  const names = Object.keys(solutionProductImages).filter(product => solution.includes(product));
  box.innerHTML = names.map(product => `<figure class="solution-product"><img src="${solutionProductImages[product]}" alt="Bao bì ${product}" loading="lazy"><figcaption>${product}</figcaption></figure>`).join('');
}
function renderCrop(crop) {
  renderCropProcess(crop);
  const grid = document.querySelector('#pestLibraryGrid');
  grid.innerHTML = cropLibrary[crop].map(([name,symptom,atlas,pos], index) => { const photo = libraryPhotos[name]; return `<article class="pest-item" tabindex="0" role="button" data-pest-index="${index}" aria-label="Xem chi tiết ${name}"><div class="pest-sprite${photo ? '' : ' photo-pending'}" style="background-image:${photo ? `url('${photo}')` : 'none'};background-size:contain;background-position:center"></div><div><small>${atlas === 'disease' ? 'Bệnh hại' : 'Sâu hại'}</small><h4>${name}</h4><p>${symptom}</p></div></article>`; }).join('');
  grid.querySelectorAll('.pest-item').forEach(card => {
    const open = () => openPestDetail(crop, cropLibrary[crop][Number(card.dataset.pestIndex)]);
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  });
}
document.querySelectorAll('[data-crop]').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('[data-crop]').forEach(item => item.classList.remove('active')); button.classList.add('active'); renderCrop(button.dataset.crop); }));
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
document.querySelector('.pest-modal-close').addEventListener('click', () => pestDetailModal.close());
pestDetailModal.addEventListener('click', event => { if (event.target === pestDetailModal) pestDetailModal.close(); });

const cropProcesses = [
  {crop:'Lúa',image:'assets/pests/rice-stem-borer-inside-rice-v2.png',target:'Sâu đục thân lúa · sâu cuốn lá · đạo ôn · rầy nâu',exact:true,product:'Sâu đục thân lúa: Sharking 25SC (Chlorantraniliprole + Chlorfenapyr), Pitako USA 18.5SC (Chlorantraniliprole) hoặc SAMTAKO 20SC (Chlorantraniliprole + Indoxacarb) — ưu tiên tham khảo theo hoạt chất, chỉ dùng khi nhãn phù hợp. Sâu cuốn lá: Techtimex 50WG đúng nhãn. Đạo ôn: Nofada 822WP đúng nhãn.',steps:['Thăm ruộng 2 lần/tuần; kiểm tra ổ trứng, dảnh héo, bông bạc, lá cuốn và vết bệnh hình thoi.','Vệ sinh gốc rạ, gieo cấy đồng loạt, bón đạm cân đối; theo dõi bướm rộ và bảo vệ thiên địch.','Sâu đục thân: xử lý khi sâu non mới nở, trước khi chui vào thân; đối chiếu Sharking, Pitako hoặc SAMTAKO theo nhãn. Sâu cuốn lá dùng Techtimex; đạo ôn dùng Nofada đúng nhãn.','Kiểm tra lại sau 3–5 ngày; ghi chép hiệu lực, giữ thiên địch và luân phiên nhóm IRAC/FRAC.']},
  {crop:'Chè',image:'assets/pests/tea-green-leafhopper.webp',target:'Rầy xanh · bọ trĩ · thán thư',product:'Rocky 150SC, IMITADO 350SC hoặc Cetamiusavb 35WG cho nhóm chích hút; Unizeb M-45 80WP hoặc Rhett 60WG cho nhóm bệnh nấm — căn cứ hoạt chất, phải đối chiếu nhãn chè.',steps:['Kiểm tra búp non và mặt dưới lá vào sáng sớm; tách ổ bệnh khỏi lô khỏe.','Tỉa tán, thu hái đúng lứa, bón cân đối; ưu tiên bảo vệ thiên địch.','Chọn cơ chế theo đối tượng; không suy diễn từ hiệu lực hoạt chất sang quyền sử dụng trên chè.','Đánh giá búp mới sau xử lý và tuân thủ nghiêm thời gian cách ly trước thu hái.']},
  {crop:'Vải',image:'assets/pests/litchi-stink-bug.webp',target:'Bọ xít · sâu ăn lá · thán thư · sương mai',product:'Sharking 25SC, Pitako USA 18.5SC, SAMTAKO 20SC, Matsu Power 12SC hoặc Techtimex 50WG cho sâu ăn lá; Unizeb M-45 80WP/Rhett 60WG cho bệnh nấm — tham khảo theo hoạt chất, đối chiếu nhãn vải.',steps:['Theo dõi từ ra lộc, ra hoa đến quả non; kiểm tra chùm quả sau mưa.','Thu ổ trứng, tỉa tán, tiêu hủy quả bệnh và giữ vườn thoáng.','Can thiệp sớm theo ngưỡng; chọn đúng thuốc đã đăng ký, tránh phun khi ong thụ phấn hoạt động.','Kiểm tra rụng quả và vết bệnh sau 5–7 ngày; bảo đảm cách ly trước thu hoạch.']},
  {crop:'Dưa chuột',image:'assets/pests/downy-mildew-cucumber.jpg',target:'Bọ trĩ · rệp mềm · sương mai',product:'Cetamiusavb 35WG, Rocky 150SC hoặc IMITADO 350SC cho bọ trĩ/rệp; Unizeb M-45 80WP hoặc Rhett 60WG cho bệnh nấm — căn cứ hoạt chất, đối chiếu nhãn dưa chuột.',steps:['Soi mặt dưới lá, hoa và đọt; đánh dấu vết vàng góc cạnh sau đêm ẩm.','Làm giàn thoáng, tưới gốc buổi sáng, bỏ lá bệnh và quản lý cỏ ký chủ.','Chỉ phun khi đạt ngưỡng; phủ đúng mặt dưới lá và luân phiên nhóm cơ chế.','Theo dõi lá non sau 3 ngày; giữ đúng cách ly vì quả được thu liên tục.']},
  {crop:'Sầu riêng',image:'assets/pests/durian-phytophthora.webp',target:'Rệp sáp · bọ trĩ · Phytophthora · thán thư',product:'Cetamiusavb 35WG, Rocky 150SC hoặc IMITADO 350SC cho nhóm chích hút; Unizeb M-45 80WP, Rhett 60WG hoặc Masterone 26SC cho nhóm bệnh nấm — tham khảo theo hoạt chất, đối chiếu nhãn sầu riêng.',steps:['Khảo sát rễ, cổ thân, tán và trái; đặc biệt sau mưa kéo dài hoặc vườn úng.','Thoát nước, vệ sinh vết bệnh, kiểm soát kiến và tỉa cành tạo thông thoáng.','Xác định đúng tác nhân trước khi chọn hoạt chất; xử lý khu trú, không phun tràn lan.','Theo dõi mép vết bệnh, chồi non và rễ mới; khử trùng dụng cụ giữa các cây.']},
  {crop:'Cam, quýt',image:'assets/pests/citrus-greening.webp',target:'Rầy chổng cánh · sâu vẽ bùa · nhện · chảy mủ',product:'Rocky 150SC, IMITADO 350SC, Cetamiusavb 35WG cho nhóm chích hút; Pitako USA 18.5SC/Techtimex 50WG cho sâu non; thuốc bệnh chỉ theo đúng chẩn đoán. Greening không thể chữa bằng thuốc BVTV.',steps:['Kiểm tra từng đợt lộc; phân biệt greening với thiếu dinh dưỡng và bệnh rễ.','Dùng giống sạch, tỉa cây bệnh, quản lý rầy đồng loạt và giữ cổ rễ khô thoáng.','Chọn sản phẩm có nhãn cam quýt; không dùng thuốc bệnh để “chữa” cây đã nhiễm greening.','Theo dõi lộc kế tiếp, mật số môi giới và loại bỏ sớm nguồn bệnh xác định.']},
  {crop:'Cà phê',image:'assets/pests/coffee-anthracnose.webp',target:'Mọt · rệp sáp · rỉ sắt · thán thư',exact:true,product:'Masterone 26SC (Fenoxanil + Kresoxim-methyl) đúng nhãn cho thán thư cà phê; Rocky 150SC/IMITADO 350SC tham khảo cho rệp chích hút; Rhett 60WG tham khảo nhóm rỉ sắt — các mục tham khảo phải đối chiếu nhãn.',steps:['Kiểm tra chùm quả, cành héo, mặt dưới lá và vùng rễ; thu quả rụng để xem mọt.','Hái vét, cắt cành bệnh, quản lý kiến, điều chỉnh che bóng và dinh dưỡng.','Thán thư: Fenoxanil + Kresoxim-methyl theo nhãn. Không dùng thay cho xử lý mọt/rệp/rỉ sắt.','Đánh giá vết bệnh và quả mới sau 5–7 ngày; luân phiên FRAC và ghi nhật ký.']},
  {crop:'Thanh long',image:'assets/pests/dragonfruit-anthracnose.webp',target:'Rệp sáp · ruồi quả · đốm nâu · thán thư',exact:true,product:'Unizeb M-45 80WP (Mancozeb) đúng nhãn cho thán thư thanh long; Rocky 150SC/IMITADO 350SC tham khảo cho rệp sáp. Ruồi quả ưu tiên bao quả, vệ sinh và bẫy; mọi mục tham khảo phải đối chiếu nhãn.',steps:['Khảo sát cành, tai quả và vết châm; tăng tần suất kiểm tra trong mùa mưa.','Tỉa cành bệnh, thoát nước, bao quả/bẫy ruồi và kiểm soát kiến mang rệp.','Thán thư: Mancozeb đa điểm theo đúng nhãn; không coi là giải pháp cho ruồi quả hay rệp sáp.','Theo dõi vết mới, thu gom quả hỏng và tuân thủ cách ly trước thu hoạch.']},
  {crop:'Cà chua',image:'assets/pests/tomato-late-blight.webp',target:'Bọ phấn · sâu vẽ bùa · sâu đục quả · mốc sương',product:'Rocky 150SC/IMITADO 350SC/Cetamiusavb 35WG cho bọ phấn; Pitako USA 18.5SC, SAMTAKO 20SC, Matsu Power 12SC cho sâu non; Unizeb M-45 80WP/Rhett 60WG cho bệnh nấm — tham khảo theo hoạt chất, đối chiếu nhãn cà chua.',steps:['Soi mặt dưới lá và quả non; theo dõi mốc sương khi đêm lạnh ẩm hoặc mưa kéo dài.','Nhổ cây héo xanh, vệ sinh tàn dư, làm giàn thoáng và quản lý bọ phấn truyền virus.','Can thiệp khi sâu nhỏ/bệnh mới chớm; không dùng thuốc nấm cho héo xanh vi khuẩn hoặc virus.','Kiểm tra lá ngọn và quả sau 3–5 ngày; giữ thời gian cách ly trước hái.']},
  {crop:'Cây hoa thập tự',image:'assets/pests/crucifer-diamondback-moth.webp',target:'Sâu tơ · bọ nhảy · rệp xám · sương mai',product:'Pitako USA 18.5SC, Sharking 25SC, SAMTAKO 20SC, Matsu Power 12SC hoặc Techtimex 50WG cho sâu tơ; Rocky 150SC/IMITADO 350SC cho rệp; Unizeb M-45 80WP cho bệnh nấm — tham khảo theo hoạt chất, đối chiếu nhãn rau.',steps:['Lật mặt dưới lá, đếm sâu nhỏ và lỗ thủng; kiểm tra rễ khi cây héo.','Luân canh, lưới chắn, vệ sinh tàn dư và bảo vệ ong ký sinh sâu tơ.','Luân phiên cơ chế, không lặp một nhóm liên tiếp; sưng rễ ưu tiên phòng bằng canh tác.','Đánh giá lá non sau 2–3 ngày và tuân thủ cách ly nghiêm vì rau ăn lá.']},
  {crop:'Cây hành',image:'assets/pests/onion-purple-blotch.webp',target:'Bọ trĩ · sâu xám · đốm tím · sương mai',product:'Cetamiusavb 35WG hoặc Rocky 150SC cho bọ trĩ; Matsu Power 12SC/SAMTAKO 20SC cho sâu non; Unizeb M-45 80WP hoặc Rhett 60WG cho bệnh nấm — tham khảo theo hoạt chất, đối chiếu nhãn hành.',steps:['Tách bẹ lá để đếm bọ trĩ; quan sát vết tím và mốc xám sau sương đêm.','Luân canh, tưới buổi sáng, thoát nước và loại bỏ lá/củ bệnh.','Phủ thuốc đúng bẹ lá khi đạt ngưỡng; luân phiên cơ chế, tránh phun định kỳ vô căn cứ.','Kiểm tra lá mới và đáy củ; dừng thuốc đúng thời gian cách ly trước thu hoạch.']},
  {crop:'Hoa hồng',image:'assets/pests/rose-black-spot.webp',target:'Bọ trĩ · rệp mềm · nhện đỏ · đốm đen · gỉ sắt',product:'Cetamiusavb 35WG cho bọ trĩ và Rhett 60WG cho gỉ sắt là căn cứ theo hoạt chất/đăng ký trên hoa cúc; Rocky 150SC/IMITADO 350SC tham khảo nhóm chích hút. Không mặc nhiên dùng cho hoa hồng nếu nhãn không ghi.',steps:['Kiểm tra nụ, mặt dưới lá và lá già; phân biệt nhện với bọ trĩ trước xử lý.','Cắt lá bệnh, tưới gốc, tỉa tán và vệ sinh dụng cụ giữa các luống.','Chọn đúng nhóm côn trùng/bệnh; phun thử diện nhỏ để tránh cháy cánh hoa.','Theo dõi chồi và nụ mới, luân phiên cơ chế và loại bỏ lá bệnh tái xuất hiện.']}
];
function renderCropProcess(crop) {
  const item = cropProcesses.find(process => process.crop === cropNames[crop]);
  const panel = document.querySelector('#cropProcessPanel');
  if (!item || !panel) return;
  panel.innerHTML = `<article role="button" tabindex="0" aria-label="Phóng to toàn bộ quy trình cây ${item.crop}"><div class="crop-process-cover" style="background-image:url('${item.image}')"><span class="process-zoom-hint" aria-hidden="true">⌕ Phóng to toàn bộ quy trình</span><div><small>Quy trình theo cây trồng</small><h4>${item.crop}</h4></div></div><div class="crop-process-content"><div class="crop-process-head"><h4>Quy trình xử lý sâu, bệnh hại</h4><span class="label-status${item.exact ? ' exact' : ''}">${item.exact ? 'Có sản phẩm đúng nhãn' : 'Tham khảo theo hoạt chất'}</span></div><p class="process-target">${item.target}</p><ol class="process-steps">${item.steps.map((step,index) => `<li><b>${index + 1}</b><div><strong>${['Thăm đồng & nhận diện','Canh tác & phòng ngừa','Can thiệp có mục tiêu','Đánh giá & luân phiên'][index]}</strong>${step}</div></li>`).join('')}</ol><div class="process-product"><strong>Sản phẩm Agrotech Trường Lâm:</strong> ${item.product}</div><p class="process-legal">Chỉ sử dụng khi nhãn sản phẩm ghi đúng cây trồng, đối tượng, liều lượng và thời gian cách ly. Nội dung “tham khảo theo hoạt chất” là căn cứ kỹ thuật để đối chiếu, không thay thế đăng ký trên nhãn.</p></div></article>`;
  const processCard = panel.querySelector('article');
  const openProcess = () => openProcessDetail(processCard);
  processCard.addEventListener('click', openProcess);
  processCard.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openProcess();
    }
  });
}

const processDetailModal = document.querySelector('#processDetailModal');
function openProcessDetail(processCard) {
  const large = document.querySelector('#processDetailLarge');
  large.innerHTML = '';
  const copy = processCard.cloneNode(true);
  copy.removeAttribute('role');
  copy.removeAttribute('tabindex');
  copy.removeAttribute('aria-label');
  const hint = copy.querySelector('.process-zoom-hint');
  if (hint) hint.remove();
  large.appendChild(copy);
  const protectionMark = document.createElement('div');
  protectionMark.className = 'process-protection-mark';
  protectionMark.setAttribute('aria-hidden', 'true');
  protectionMark.innerHTML = '<strong>AGROTECH TRƯỜNG LÂM</strong><span>© Nội dung được bảo hộ</span>';
  large.appendChild(protectionMark);
  processDetailModal.showModal();
}
document.querySelector('.process-detail-close').addEventListener('click', () => processDetailModal.close());
processDetailModal.addEventListener('click', event => { if (event.target === processDetailModal) processDetailModal.close(); });
renderCrop('rice');

const newsGrid = document.querySelector('#newsGrid');
const newsUpdated = document.querySelector('#newsUpdated');
const escapeNews = value => String(value || '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
fetch('news-data.json', { cache: 'no-store' }).then(response => response.ok ? response.json() : Promise.reject()).then(data => {
  const updated = new Date(data.updatedAt);
  newsUpdated.textContent = `lúc ${updated.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}, ${updated.toLocaleDateString('vi-VN')}`;
  newsGrid.innerHTML = data.items.map(item => `<article class="news-card reveal visible"><div class="news-meta"><span>${escapeNews(item.source)}</span><time datetime="${escapeNews(item.date)}">${new Date(item.date).toLocaleDateString('vi-VN')}</time></div><h3>${escapeNews(item.title)}</h3><p>${escapeNews(item.summary)}</p><a href="${escapeNews(item.url)}" target="_blank" rel="noopener noreferrer">Đọc bản tin gốc →</a></article>`).join('');
}).catch(() => {
  newsUpdated.textContent = 'chưa thể tải dữ liệu';
  newsGrid.innerHTML = '<article class="news-card"><h3>Không tải được bản tin</h3><p>Vui lòng thử tải lại trang hoặc liên hệ chuyên viên để nhận thông tin tại địa phương.</p></article>';
});

const marketGrid = document.querySelector('#marketGrid');
const marketContent = document.querySelector('#marketContent');
const marketTitle = document.querySelector('#marketTitle');
const marketEyebrow = document.querySelector('#marketEyebrow');
const marketMore = document.querySelector('#marketMore');
const marketUpdated = document.querySelector('#marketUpdated');
let marketGroups = [];
let activeMarketCategory = 'fertilizer';
const marketCategories = {
  fertilizer:{title:'Giá phân bón',eyebrow:'Vật tư đầu vào',more:'Xem đầy đủ giá phân bón →',url:'/gia-phan-bon-hom-nay/',image:'assets/market-backgrounds/fertilizer-v1.webp'},
  rice:{title:'Giá lúa gạo',eyebrow:'Thị trường nông sản',more:'Xem nguồn giá lúa gạo →',url:'https://banggianongsan.com/gia-lua-gao-hom-nay/',image:'assets/market-backgrounds/rice-v1.webp'},
  coffee:{title:'Giá cà phê',eyebrow:'Thị trường nông sản',more:'Xem nguồn giá cà phê →',url:'https://banggianongsan.com/bang-gia-ca-phe/',image:'assets/market-backgrounds/coffee-v1.webp'},
  durian:{title:'Giá sầu riêng',eyebrow:'Thị trường nông sản',more:'Xem nguồn giá sầu riêng →',url:'https://banggianongsan.com/bang-gia-sau-rieng/',image:'assets/market-backgrounds/durian-v1.webp'}
};
const marketGroupMarkup = groups => groups.length ? groups.map(group => `<section class="market-price-group"><h4>${escapeNews(group.name)}</h4><ul>${(group.items || []).map(item => `<li><div class="market-price-line"><strong>${escapeNews(item.name)}:</strong> <span>${escapeNews(item.price)}</span></div>${item.detail ? `<small>${escapeNews(item.detail)}</small>` : ''}<a href="${escapeNews(item.url)}" target="_blank" rel="noopener noreferrer" title="${escapeNews(item.sourceTitle || '')}">${escapeNews(item.source)} · ${new Date(item.date).toLocaleDateString('vi-VN')} ↗</a></li>`).join('')}</ul></section>`).join('') : '<section class="market-price-group market-empty"><p>Chưa có báo giá phù hợp. Hệ thống sẽ thử lại trong lần cập nhật tiếp theo.</p></section>';
function renderMarket() {
  if (!marketGrid || !marketContent) return;
  const config = marketCategories[activeMarketCategory];
  marketGrid.style.setProperty('--market-background', `url("${config.image}")`);
  marketGrid.dataset.category = activeMarketCategory;
  marketTitle.textContent = config.title;
  marketEyebrow.textContent = config.eyebrow;
  marketMore.textContent = config.more;
  marketMore.href = config.url;
  if (activeMarketCategory === 'fertilizer') {
    marketMore.removeAttribute('target');
    marketMore.removeAttribute('rel');
  } else {
    marketMore.setAttribute('target', '_blank');
    marketMore.setAttribute('rel', 'noopener noreferrer');
  }
  marketContent.innerHTML = marketGroupMarkup(marketGroups.filter(group => (group.category || 'fertilizer') === activeMarketCategory));
}
document.querySelectorAll('[data-market-category]').forEach(button => button.addEventListener('click', () => {
  activeMarketCategory = button.dataset.marketCategory;
  document.querySelectorAll('[data-market-category]').forEach(item => {
    const selected = item === button;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  renderMarket();
}));
if (marketGrid && marketUpdated) {
  fetch('market-data.json', { cache: 'no-store' }).then(response => response.ok ? response.json() : Promise.reject()).then(data => {
    marketGroups = Array.isArray(data.groups) ? data.groups : [];
    const updated = new Date(data.updatedAt);
    marketUpdated.textContent = `Lần quét: ${updated.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}, ${updated.toLocaleDateString('vi-VN')}`;
    renderMarket();
  }).catch(() => { marketUpdated.textContent = 'Chưa thể tải dữ liệu'; renderMarket(); });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  document.querySelectorAll('.catalog-card').forEach(card => card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter));
}));

const form = document.querySelector('#consultForm');
const toast = document.querySelector('.toast');
const CONSULT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzkL6gkY3hUs1zgZ2FqMAq_1knnpZNUbkXUjohSwyKio_Rq3VL7ieEzENSAUF7907_n/exec';

form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const phone = String(data.get('phone') || '').trim();
  const issue = String(data.get('issue') || '').trim();
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.querySelector('.submit-label');
  const message = [
    'YÊU CẦU TƯ VẤN THUỐC BVTV',
    `Họ tên: ${name}`,
    `Số điện thoại: ${phone}`,
    `Cây trồng / tình trạng: ${issue || 'Chưa mô tả'}`,
    `Gửi từ website lúc: ${new Date().toLocaleString('vi-VN')}`
  ].join('\n');
  const zaloUrl = `https://zalo.me/0388051282?text=${encodeURIComponent(message)}`;
  const zaloWindow = window.open('', '_blank');

  submitButton.disabled = true;
  submitButton.classList.add('is-sending');
  submitLabel.textContent = 'Đang lưu thông tin...';

  try {
    const payload = new URLSearchParams({ name, phone, issue, consent: 'accepted' });
    const response = await fetch(CONSULT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: payload
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || 'Không thể lưu thông tin');

    toast.textContent = 'Đã lưu đăng ký thành công. Đang mở Zalo để quý khách gửi nội dung.';
    toast.classList.add('show');
    form.reset();
    if (zaloWindow) {
      zaloWindow.opener = null;
      zaloWindow.location.href = zaloUrl;
    } else {
      window.location.href = zaloUrl;
    }
  } catch (error) {
    if (zaloWindow) zaloWindow.close();
    toast.textContent = 'Chưa thể lưu thông tin. Vui lòng kiểm tra mạng và thử lại hoặc gọi 0388 051 282.';
    toast.classList.add('show');
  } finally {
    submitButton.disabled = false;
    submitButton.classList.remove('is-sending');
    submitLabel.textContent = 'Gửi đăng ký tư vấn';
    setTimeout(() => toast.classList.remove('show'), 5000);
  }
});
const mottoText = document.querySelector('#mottoText');
if (mottoText) {
  const mottos = [
    'Vững cây hôm nay — Bội thu ngày mai',
    'Hiểu cây trồng — Đúng giải pháp — Trọn niềm tin',
    'Đồng hành cùng nhà nông, kiến tạo mùa vụ bền vững',
    'Chăm từng mầm xanh — Gieo triệu mùa vàng'
  ];
  let mottoIndex = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    setInterval(() => {
      mottoText.classList.add('is-changing');
      setTimeout(() => {
        mottoIndex = (mottoIndex + 1) % mottos.length;
        mottoText.textContent = mottos[mottoIndex];
        mottoText.classList.remove('is-changing');
      }, 560);
    }, 6500);
  }
}

// Hạn chế thao tác sao chép/lưu nội dung thông thường trên máy tính và điện thoại.
// Đây là lớp bảo vệ giao diện; nội dung hiển thị trên web vẫn có thể bị chụp màn hình.
const protectedMediaSelector = [
  'img',
  '.featured-media',
  '.catalog-photo',
  '.product-image',
  '.modal-product-image',
  '.modal-pest-reference',
  '.pest-sprite',
  '.pest-detail-image',
  '.photo-frame',
  '.hero',
  '.crop-process-panel',
  '.process-detail-modal'
].join(',');

const editableSelector = 'input, textarea, select, [contenteditable="true"]';
let protectionNoticeTimer;
function showProtectionNotice() {
  if (!toast) return;
  toast.textContent = 'Nội dung thuộc bản quyền Agrotech Trường Lâm. Vui lòng không sao chép.';
  toast.classList.add('show');
  clearTimeout(protectionNoticeTimer);
  protectionNoticeTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelectorAll('img').forEach(image => {
  image.draggable = false;
  image.setAttribute('draggable', 'false');
});

document.addEventListener('dragstart', event => {
  if (event.target.closest?.(protectedMediaSelector)) {
    event.preventDefault();
    showProtectionNotice();
  }
});

document.addEventListener('contextmenu', event => {
  if (!event.target.closest?.(editableSelector)) {
    event.preventDefault();
    showProtectionNotice();
  }
});

document.addEventListener('copy', event => {
  if (!event.target.closest?.(editableSelector)) {
    event.preventDefault();
    if (event.clipboardData) event.clipboardData.setData('text/plain', '© Agrotech Trường Lâm — Nội dung được bảo hộ.');
    showProtectionNotice();
  }
});

document.addEventListener('cut', event => {
  if (!event.target.closest?.(editableSelector)) event.preventDefault();
});

document.addEventListener('keydown', event => {
  if (event.target.closest?.(editableSelector)) return;
  const key = event.key.toLowerCase();
  const blockedShortcut = (event.ctrlKey || event.metaKey) && ['c', 's', 'u'].includes(key);
  if (blockedShortcut || event.key === 'F12' || ((event.ctrlKey || event.metaKey) && event.shiftKey && ['i', 'j', 'c'].includes(key))) {
    event.preventDefault();
    showProtectionNotice();
  }
});

// Hai con bướm bay quanh phần đầu trang rồi đậu lên hai lá xanh của logo.
function createLogoButterfly(index) {
  const butterfly = document.createElement('span');
  butterfly.className = `logo-butterfly logo-butterfly--${index === 0 ? 'one' : 'two'}`;
  butterfly.setAttribute('aria-hidden', 'true');
  const palette = index === 0
    ? ['#ffcb45', '#ef6b35', '#6f2aa8']
    : ['#72d6e7', '#2f7fd3', '#7147ae'];
  butterfly.innerHTML = `<svg viewBox="0 0 24 20" focusable="false">
    <g class="wing-left"><path d="M11.5 10.8C8.2 2.2 1.2 1.1 1.7 7.1c.3 3.7 4.7 5.3 9.8 4.9Z" fill="${palette[0]}" stroke="${palette[2]}" stroke-width=".8"/><path d="M10.8 12.2C6.5 11.8 3 14.1 5.1 17c1.7 2.3 5.2.1 6.7-3.4Z" fill="${palette[1]}" stroke="${palette[2]}" stroke-width=".8"/></g>
    <g class="wing-right"><path d="M12.5 10.8c3.3-8.6 10.3-9.7 9.8-3.7-.3 3.7-4.7 5.3-9.8 4.9Z" fill="${palette[0]}" stroke="${palette[2]}" stroke-width=".8"/><path d="M13.2 12.2c4.3-.4 7.8 1.9 5.7 4.8-1.7 2.3-5.2.1-6.7-3.4Z" fill="${palette[1]}" stroke="${palette[2]}" stroke-width=".8"/></g>
    <path d="M12 7.4c1.15 0 1.55 2.1 1.05 6.8-.17 1.6-1.93 1.6-2.1 0C10.45 9.5 10.85 7.4 12 7.4Z" fill="#28362f"/><path d="M11.6 7.8C10.7 5.5 9.7 4.5 8.8 4M12.4 7.8c.9-2.3 1.9-3.3 2.8-3.8" fill="none" stroke="#28362f" stroke-width=".7" stroke-linecap="round"/>
  </svg>`;
  return butterfly;
}

function landButterflyOnLogo(butterfly, brand) {
  butterfly.getAnimations().forEach(animation => animation.cancel());
  brand.appendChild(butterfly);
  butterfly.style.left = '';
  butterfly.style.top = '';
  butterfly.style.transform = '';
  butterfly.classList.add('is-landed');
}

function getButterflyTarget(brand, index) {
  const box = brand.getBoundingClientRect();
  return index === 0
    ? {x: box.left + box.width * .68, y: box.top + box.height * .05, angle: -13}
    : {x: box.left + box.width * .82, y: box.top + box.height * .16, angle: 15};
}

function flyButterflyLoop(butterfly, brand, index, firstFlight = false) {
  if (!document.body.contains(butterfly) || !document.body.contains(brand)) return;

  const currentBox = butterfly.getBoundingClientRect();
  const start = firstFlight
    ? (index === 0 ? [window.innerWidth + 30, window.innerHeight * .3, -18] : [-30, window.innerHeight * .5, 18])
    : [currentBox.left + currentBox.width / 2, currentBox.top + currentBox.height / 2, index ? 15 : -13];

  document.body.appendChild(butterfly);
  butterfly.classList.remove('is-landed');
  const vw = window.innerWidth;
  const vh = Math.min(window.innerHeight, 900);
  const target = getButterflyTarget(brand, index);
  const loops = index === 0
    ? [[vw * .28, vh * .16, -24], [vw * .58, vh * .35, 18], [vw * .82, vh * .13, -18], [vw * .48, 78, 22], [vw * .2, vh * .27, -16]]
    : [[vw * .22, vh * .38, 19], [vw * .5, vh * .14, -17], [vw * .78, vh * .32, 20], [vw * .62, 68, -20], [vw * .34, vh * .18, 16]];
  const points = [start].concat(loops, [[target.x, target.y, target.angle]]);
  const frames = points.map((point, frameIndex) => ({
    left: `${point[0]}px`,
    top: `${point[1]}px`,
    transform: `translate(-50%,-50%) rotate(${point[2]}deg)`,
    offset: frameIndex / (points.length - 1)
  }));
  const animation = butterfly.animate(frames, {
    duration: index === 0 ? 12800 : 13900,
    delay: firstFlight ? index * 650 : index * 280,
    easing: 'cubic-bezier(.42,.08,.36,1)',
    fill: 'forwards'
  });

  animation.finished.then(() => {
    landButterflyOnLogo(butterfly, brand);
    const restTime = index === 0 ? 4700 : 5300;
    window.setTimeout(() => flyButterflyLoop(butterfly, brand, index), restTime);
  }).catch(() => {});
}

function startLogoButterflies() {
  const brand = document.querySelector('.site-header .brand');
  if (!brand || !window.Element?.prototype.animate) return;

  const butterflies = [createLogoButterfly(0), createLogoButterfly(1)];
  butterflies.forEach(butterfly => document.body.appendChild(butterfly));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    butterflies.forEach(butterfly => landButterflyOnLogo(butterfly, brand));
    return;
  }

  butterflies.forEach((butterfly, index) => flyButterflyLoop(butterfly, brand, index, true));
}

window.addEventListener('load', () => window.setTimeout(startLogoButterflies, 450), {once:true});
