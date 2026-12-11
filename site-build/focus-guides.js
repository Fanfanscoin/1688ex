// First-wave local guides. These expand a visitor task without implying that Zhang Fuqiang sells the underlying product or service.
module.exports = {
  'zh-hant': {
    'export-fasteners': {
      sections: [
        ['先固定圖面版本', '詢價信與附件要指向同一版圖面。若尺寸、公差或表面處理有修訂，請在檔名與信件內標明版本，並請對方回覆所採用的版本。'],
        ['把報價條件寫在同一張表', '依序列出材質、強度等級、數量、預計交期、檢驗項目及所需文件。對標準件與按圖製作的部分分開列示，才容易看出價格差異。'],
        ['收到報價後先比差異', '先確認各家是否包含樣品、測試、包裝及運送，再比較單價。若供應商提出替代材料或公差，應要求逐項標明，避免把不同規格當成同一件商品。']
      ],
      questions: [
        ['只有照片可以詢價嗎？', '照片能用來說明用途，但通常不足以核對尺寸與驗收條件；請另備圖面或完整規格。'],
        ['兩份報價為何不能直接比單價？', '圖面版本、材料、數量及檢驗文件只要有一項不同，單價就不代表相同交付範圍。']
      ]
    }
  },
  en: {
    'export-fasteners': {
      sections: [
        ['Start with one drawing revision', 'Name the drawing revision in the RFQ and ask each supplier to confirm which revision they priced. List critical dimensions and tolerances separately if they are easy to overlook on the drawing.'],
        ['Make material and inspection comparable', 'State the material or grade, finish, expected quantity, and any required test or inspection documents. Ask whether samples and traceability records are included in the quoted scope.'],
        ['Spell out delivery assumptions', 'Include the destination, requested lead time, packaging needs, and whether the quote covers tooling or repeat orders. A low unit price is hard to interpret when these items are missing.']
      ],
      questions: [
        ['Can a photo replace a technical drawing?', 'A photo can show the application, but it rarely defines the dimensions and acceptance criteria needed for a comparable custom-part quote.'],
        ['What should I compare before price?', 'Compare revision, material, finish, quantity, inspection documents, exclusions, and delivery terms first. Then compare prices for the same scope.']
      ]
    }
  },
  de: {
    'construction-machinery': {
      sections: [
        ['Die engste Durchfahrt zuerst messen', 'Notieren Sie die tatsächlich verfügbare Breite und Höhe an Toren, Wegen und Übergängen. Vergleichen Sie diese Werte mit den Transportmaßen der konkreten Maschine und ihrer Ausstattung.'],
        ['Grabtiefe nur mit passender Ausrüstung vergleichen', 'Eine maximale Grabtiefe allein beschreibt den Einsatz nicht. Prüfen Sie Ausleger, Löffel, Arbeitsradius und den Platz zum Schwenken anhand des jeweiligen Datenblatts.'],
        ['Boden, Transport und Betreuung einbeziehen', 'Untergrund, Maschinengewicht, Transportweg und verfügbare Anbaugeräte gehören zur Vorauswahl. Für eine tatsächliche Miete oder Anschaffung müssen Verfügbarkeit, Einweisung und Service vor Ort geklärt werden.']
      ],
      questions: [
        ['Reicht die Tonnenklasse für die Auswahl?', 'Nein. Durchfahrtsmaße, Arbeitsbereich, Boden und Ausrüstung können bei Maschinen derselben Gewichtsklasse unterschiedlich sein.'],
        ['Sind die Zahlen hier ein Angebot?', 'Nein. Diese Seite zeigt die Prüfreihenfolge; verbindliche Maße und Konditionen stehen in den Unterlagen des jeweiligen Anbieters.']
      ]
    }
  },
  ja: {
    'inventory-software': {
      sections: [
        ['差異が出た店舗と商品を絞る', 'まず同じ日時を基準に、商品コード、店舗、システム上の数量、実棚の数量を並べます。全商品の集計から始めるより、差異のある行を特定しやすくなります。'],
        ['入出庫の履歴を順番に確認する', '仕入れ、店舗間移動、販売、返品、棚卸調整の記録を時系列で見ます。移動元の出庫と移動先の入庫が別の日に処理されていないか確認します。'],
        ['導入前に少量のデータで試す', '旧システムから移す場合は、商品コードや単位の対応表を作り、一部の店舗と商品で移行結果を照合します。機能名だけで判断せず、実際の業務手順で試します。']
      ],
      questions: [
        ['複数店舗の在庫差異はどこから調べますか？', '基準日時と商品コードを揃え、差異のある店舗の商品から移動・返品・調整履歴を追います。'],
        ['このページでソフトを試用できますか？', 'できません。ここでは確認手順を整理しています。試用条件は実際の製品提供元で確認してください。']
      ]
    }
  },
  th: {
    'export-fasteners': {
      sections: [
        ['ใช้แบบฉบับเดียวกันในการขอราคา', 'ระบุเลขฉบับของแบบ ขนาด และค่าคลาดเคลื่อนให้ชัดเจน ขอให้ผู้เสนอราคายืนยันว่าอ้างอิงแบบฉบับใด เพื่อป้องกันการเปรียบเทียบคนละสเปก'],
        ['รวมเงื่อนไขวัสดุและการตรวจสอบ', 'แจ้งชนิดวัสดุ จำนวนที่ต้องการ การเคลือบผิว และเอกสารการทดสอบหรือการตรวจสอบที่ต้องส่งมอบ แยกข้อมูลที่จำเป็นออกจากตัวเลือกที่เปลี่ยนแปลงได้'],
        ['ตรวจสิ่งที่รวมและไม่รวมในราคา', 'สอบถามเรื่องตัวอย่าง บรรจุภัณฑ์ ระยะเวลาผลิต การจัดส่ง และรายการที่ไม่รวม ก่อนนำราคาต่อชิ้นของแต่ละรายมาเทียบกัน']
      ],
      questions: [
        ['ใช้รูปถ่ายแทนแบบวิศวกรรมได้หรือไม่', 'รูปถ่ายช่วยอธิบายการใช้งาน แต่โดยทั่วไปยังไม่ระบุขนาดและเกณฑ์รับงานครบสำหรับการเปรียบเทียบราคา'],
        ['เว็บไซต์นี้รับผลิตหรือเสนอราคาหรือไม่', 'ไม่รับผลิตและไม่เสนอราคา หน้านี้ช่วยจัดรายการข้อมูลที่ควรส่งให้ผู้ผลิตจริง']
      ]
    }
  },
  'pt-br': {
    'inventory-software': {
      sections: [
        ['Defina a data e o produto da conferência', 'Compare o mesmo código de produto, a mesma unidade e a mesma data em cada loja. Registre o saldo no sistema e a contagem física antes de analisar a diferença.'],
        ['Siga as transferências de ponta a ponta', 'Confira a saída da loja de origem, o recebimento na loja de destino e possíveis lançamentos em datas diferentes. Depois verifique compras, vendas, devoluções e ajustes manuais.'],
        ['Teste a migração com uma amostra pequena', 'Antes de mover todo o cadastro, relacione códigos, unidades e saldos do sistema antigo. Migre alguns produtos e lojas, confira o resultado e documente as divergências.']
      ],
      questions: [
        ['Por onde começar quando os estoques não batem?', 'Comece por um produto e uma data de referência; depois confira transferências, devoluções e ajustes da loja com diferença.'],
        ['A Zhang Fuqiang oferece um sistema de estoque?', 'Não. Esta página organiza critérios para avaliar processos e fornecedores de software.']
      ]
    }
  }
};
