window.SITE_BRAND = {
  "identity": {
    "name": "أعمال الاحتراف",
    "wordmark": "PRO STAND STUDIO"
  },
  "copy": {
    "referenceLabel": "التصميم المرجعي"
  },
  "media": {
    "model": "assets/hero-model.webp",
    "exploded": "assets/hero-exploded.webp"
  },
  "contactFields": {
    "company": "اسم المؤسسة أو الجهة",
    "contact": "الاسم",
    "email": "البريد الإلكتروني",
    "phone": "رقم الهاتف",
    "notes": "ملاحظات إضافية",
    "showNotes": true
  },
  "services": [
    [
      "custom",
      "تصميم وتصنيع",
      "جناح خشبي حسب المقاس والاستخدام.",
      "hero-mobile"
    ],
    [
      "buy",
      "شراء جناح",
      "تجهيز جناح قابل للاستخدام في مشاركات لاحقة.",
      "hf-exploded"
    ],
    [
      "rent",
      "تأجير جناح",
      "حدّد فترة الاستخدام وموقع الفعالية.",
      "hf-pavilion"
    ],
    [
      "retail",
      "تجهيز ركن عرض",
      "استغلال مساحة عرض داخل مول أو متجر.",
      "lounge"
    ],
    [
      "fixture",
      "كاونتر أو ستاند",
      "تصنيع قطعة عرض أو استقبال حسب الطلب.",
      "hero"
    ]
  ],
  "designs": [
    {
      "id": "open",
      "name": "جناح مفتوح",
      "category": "أجنحة",
      "kind": "custom",
      "image": "hf-pavilion",
      "sample": "١٨ م²",
      "description": "واجهات مفتوحة لعرض المنتجات واستقبال الزوار من الممر.",
      "width": 6,
      "depth": 3
    },
    {
      "id": "modular",
      "name": "جناح قابل للفك",
      "category": "أجنحة",
      "kind": "rent",
      "image": "hf-exploded",
      "sample": "٩ م²",
      "description": "دراسة لترتيب عناصر جناح قابل للفك وإعادة التجميع.",
      "width": 3,
      "depth": 3
    },
    {
      "id": "retail",
      "name": "ركن عرض",
      "category": "أركان",
      "kind": "retail",
      "image": "lounge",
      "sample": "٨ م²",
      "description": "نقطة عرض أو استقبال داخل مساحة تجارية.",
      "width": 4,
      "depth": 2
    },
    {
      "id": "desk",
      "name": "ركن بكاونتر استقبال",
      "category": "كاونترات",
      "kind": "fixture",
      "image": "hero",
      "sample": "مثال توضيحي",
      "description": "تكوين يوضّح موضع الكاونتر وعلاقته بممر الزوار.",
      "width": 3,
      "depth": 2
    }
  ],
  "quote": [
    {
      "id": "custom",
      "label": "تصميم وتصنيع",
      "image": "hero-mobile",
      "intro": "أضف تفاصيل تساعد على تجهيز الطلب. يمكنك إرفاق المخطط في خطوة المرفقات.",
      "fields": [
        {
          "name": "custom_width",
          "label": "العرض (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "custom_depth",
          "label": "العمق (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "custom_city",
          "label": "مدينة التنفيذ"
        },
        {
          "name": "custom_locationType",
          "label": "الاستخدام",
          "options": [
            "معرض",
            "مؤتمر",
            "مول أو متجر",
            "فعالية مؤقتة",
            "أخرى"
          ]
        },
        {
          "name": "custom_designStatus",
          "label": "التصميم المطلوب",
          "options": [
            "أحتاج تصميمًا",
            "لدي تصميم أو مخطط",
            "عندي مرجع بصري",
            "غير محدد"
          ]
        },
        {
          "name": "custom_eventLabel",
          "label": "اسم المعرض أو الفعالية",
          "optional": true
        },
        {
          "name": "custom_deadline",
          "label": "موعد المعرض",
          "type": "date",
          "optional": true
        }
      ],
      "services": [
        "التركيب",
        "الفك",
        "ديكور خشبي",
        "أرضيات أو جدران خشبية"
      ]
    },
    {
      "id": "buy",
      "label": "شراء جناح",
      "image": "hf-exploded",
      "intro": "أضف تفاصيل تساعد على تجهيز الطلب. يمكنك إرفاق المخطط في خطوة المرفقات.",
      "fields": [
        {
          "name": "buy_width",
          "label": "العرض (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "buy_depth",
          "label": "العمق (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "buy_city",
          "label": "مدينة التنفيذ"
        },
        {
          "name": "buy_locationType",
          "label": "الاستخدام",
          "options": [
            "معرض",
            "مؤتمر",
            "مول أو متجر",
            "فعالية مؤقتة",
            "أخرى"
          ]
        },
        {
          "name": "buy_designStatus",
          "label": "التصميم المطلوب",
          "options": [
            "أحتاج تصميمًا",
            "لدي تصميم أو مخطط",
            "عندي مرجع بصري",
            "غير محدد"
          ]
        },
        {
          "name": "buy_buyCount",
          "label": "عدد الأجنحة",
          "format": "integer",
          "optional": true
        }
      ],
      "services": [
        "التركيب",
        "الفك",
        "ديكور خشبي",
        "أرضيات أو جدران خشبية"
      ]
    },
    {
      "id": "rent",
      "label": "تأجير جناح",
      "image": "hf-pavilion",
      "intro": "أضف تفاصيل تساعد على تجهيز الطلب. يمكنك إرفاق المخطط في خطوة المرفقات.",
      "fields": [
        {
          "name": "rent_width",
          "label": "العرض (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "rent_depth",
          "label": "العمق (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "rent_city",
          "label": "مدينة التنفيذ"
        },
        {
          "name": "rent_locationType",
          "label": "الاستخدام",
          "options": [
            "معرض",
            "مؤتمر",
            "مول أو متجر",
            "فعالية مؤقتة",
            "أخرى"
          ]
        },
        {
          "name": "rent_designStatus",
          "label": "التصميم المطلوب",
          "options": [
            "أحتاج تصميمًا",
            "لدي تصميم أو مخطط",
            "عندي مرجع بصري",
            "غير محدد"
          ]
        },
        {
          "name": "rent_rentalStart",
          "label": "بداية التأجير",
          "type": "date"
        },
        {
          "name": "rent_rentalEnd",
          "label": "نهاية التأجير",
          "type": "date"
        }
      ],
      "services": [
        "التركيب",
        "الفك",
        "ديكور خشبي",
        "أرضيات أو جدران خشبية"
      ]
    },
    {
      "id": "retail",
      "label": "تجهيز ركن عرض",
      "image": "lounge",
      "intro": "أضف تفاصيل تساعد على تجهيز الطلب. يمكنك إرفاق المخطط في خطوة المرفقات.",
      "fields": [
        {
          "name": "retail_width",
          "label": "العرض (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "retail_depth",
          "label": "العمق (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "retail_city",
          "label": "مدينة التنفيذ"
        },
        {
          "name": "retail_locationType",
          "label": "الاستخدام",
          "options": [
            "معرض",
            "مؤتمر",
            "مول أو متجر",
            "فعالية مؤقتة",
            "أخرى"
          ]
        },
        {
          "name": "retail_designStatus",
          "label": "التصميم المطلوب",
          "options": [
            "أحتاج تصميمًا",
            "لدي تصميم أو مخطط",
            "عندي مرجع بصري",
            "غير محدد"
          ]
        },
        {
          "name": "retail_retailVenue",
          "label": "اسم المول أو موقع الركن",
          "optional": true
        }
      ],
      "services": [
        "التركيب",
        "الفك",
        "ديكور خشبي",
        "أرضيات أو جدران خشبية"
      ]
    },
    {
      "id": "fixture",
      "label": "كاونتر أو ستاند",
      "image": "hero",
      "intro": "أضف تفاصيل تساعد على تجهيز الطلب. يمكنك إرفاق المخطط في خطوة المرفقات.",
      "fields": [
        {
          "name": "fixture_width",
          "label": "العرض (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "fixture_depth",
          "label": "العمق (م)",
          "format": "decimal",
          "unit": "م",
          "optional": true
        },
        {
          "name": "fixture_city",
          "label": "مدينة التنفيذ"
        },
        {
          "name": "fixture_locationType",
          "label": "الاستخدام",
          "options": [
            "معرض",
            "مؤتمر",
            "مول أو متجر",
            "فعالية مؤقتة",
            "أخرى"
          ]
        },
        {
          "name": "fixture_designStatus",
          "label": "التصميم المطلوب",
          "options": [
            "أحتاج تصميمًا",
            "لدي تصميم أو مخطط",
            "عندي مرجع بصري",
            "غير محدد"
          ]
        },
        {
          "name": "fixture_fixtureType",
          "label": "القطعة المطلوبة",
          "options": [
            "كاونتر",
            "ستاند",
            "كلاهما"
          ]
        },
        {
          "name": "fixture_fixtureCount",
          "label": "العدد",
          "format": "integer",
          "optional": true
        }
      ],
      "services": [
        "التركيب",
        "الفك",
        "ديكور خشبي",
        "أرضيات أو جدران خشبية"
      ]
    }
  ]
};
SITE_BRAND.image = key => 'assets/' + key + '.webp';
window.SITE_BRAND.projects = [{"id": "curved-timber", "title": "واجهة خشبية منحنية", "category": "خشب وكسوة", "built": "assets/private-sevent/curved-timber-built-a.webp", "design": "assets/private-sevent/curved-timber-design.webp", "href": "project-curved-timber.html", "thumbnail": "assets/renditions/curved-timber-thumb.webp"}, {"id": "dark-entrance", "title": "واجهة داكنة بخطوط ضوئية", "category": "إضاءة وهوية", "built": "assets/private-sevent/dark-entrance-built-a.webp", "design": "assets/private-sevent/dark-entrance-design.webp", "href": "project-dark-entrance.html", "thumbnail": "assets/renditions/dark-entrance-thumb.webp"}, {"id": "green-pavilion", "title": "جناح مفتوح بالأخضر والأبيض", "category": "مساحات مفتوحة", "built": "assets/private-sevent/green-pavilion-built-a.webp", "design": "assets/private-sevent/green-pavilion-design.webp", "href": "project-green-pavilion.html", "thumbnail": "assets/renditions/green-pavilion-thumb.webp"}, {"id": "gold-arches", "title": "جناح بأقواس ذهبية", "category": "إضاءة وهوية", "built": "assets/private-sevent/gold-arches-built-a.webp", "design": "assets/private-sevent/gold-arches-design.webp", "href": "project-gold-arches.html", "thumbnail": "assets/renditions/gold-arches-thumb.webp"}, {"id": "angled-frame", "title": "ركن بإطار مائل وخشب ظاهر", "category": "خشب وكسوة", "built": "assets/private-sevent/angled-frame-built-a.webp", "design": "assets/private-sevent/angled-frame-design.webp", "href": "project-angled-frame.html", "thumbnail": "assets/renditions/angled-frame-thumb.webp"}, {"id": "blue-frame", "title": "جناح بإطار أزرق متداخل", "category": "مساحات مفتوحة", "built": "assets/private-sevent/blue-frame-built-a.webp", "design": "assets/private-sevent/blue-frame-design.webp", "href": "project-blue-frame.html", "thumbnail": "assets/renditions/blue-frame-thumb.webp"}];
