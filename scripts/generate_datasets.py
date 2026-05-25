import os
import json

# Ensure directories exist
os.makedirs("datasets/telugu", exist_ok=True)
os.makedirs("datasets/tamil", exist_ok=True)
os.makedirs("datasets/kannada", exist_ok=True)
os.makedirs("datasets/malayalam", exist_ok=True)

# Dravidian Languages Data Dictionaries
languages_data = {
    "telugu": {
        "lang_name": "Telugu",
        "script": "తెలుగు",
        "pronouns": [("అతడు", "వచ్చాడు", "he came - masculine singular"), ("ఆమె", "వచ్చింది", "she came - feminine singular"), ("వారు", "వచ్చారు", "they came - plural/respectful")],
        "verbs": [("తిను", "తిన్నాడు", "తింటాడు", "తింటాను"), ("వెళ్లు", "వెళ్లాడు", "వెళ్తాడు", "వెళ్తాను"), ("చదువు", "చదివాడు", "చదువుతాడు", "చదువుతాను")],
        "festivals": [("ఉగాది", "తెలుగు నూతన సంవత్సరం"), ("సంక్రాంతి", "పంటల పండుగ"), ("దసరా", "విజయదశమి")],
        "dance_forms": [("కూచిపూడి", "ఆంధ్రప్రదేశ్ శాస్త్రీయ నృత్యం")],
        "poets": [("నన్నయ", "ఆదికవి, మహాభారతాన్ని తెలుగులోకి అనువదించడం ప్రారంభించారు"), ("శ్రీనాథుడు", "కవిసార్వభౌముడు, హరవిలాసం రాశారు"), ("పోతన", "భాగవతాన్ని తెలుగులోకి అనువదించారు")],
        "literary_works": [("మనుచరిత్ర", "అల్లసాని పెద్దన"), ("ఆముక్తమాల్యద", "శ్రీకృష్ణదేవరాయలు"), ("కన్యాశుల్కం", "గురజాడ అప్పారావు")],
        "rivers": [("గోదావరి", "దక్షిణ గంగ"), ("కృష్ణ", "మహాబలేశ్వర్ వద్ద పుడుతుంది"), ("పెన్నా", "నంది కొండలలో పుడుతుంది")],
        "kings": [("శ్రీకృష్ణదేవరాయలు", "విజయనగర సామ్రాజ్య చక్రవర్తి"), ("గౌతమీపుత్ర శాతకర్ణి", "శాతవాహన చక్రవర్తి")],
        "code_mixed": [
            ("ఈ రోజు project submission deadline ఉంది, చాలా stress గా ఉంది.", "deadline", "ఆఖరి తేదీ"),
            ("నేను రేపు morning train లో వస్తున్నాను, నన్ను station లో pick up చేసుకోండి.", "pick up", "తీసుకొని వెళ్ళడం"),
            ("meeting లో manager చాలా updates ఇచ్చారు, అన్ని note చేసుకున్నాను.", "updates", "తాజా సమాచారం"),
            ("ఆ movie చాలా interesting గా ఉంది, తప్పకుండా watch చెయ్యి.", "watch", "చూడడం")
        ]
    },
    "tamil": {
        "lang_name": "Tamil",
        "script": "தமிழ்",
        "pronouns": [("அவன்", "வந்தான்", "he came - masculine singular"), ("அவள்", "வந்தாள்", "she came - feminine singular"), ("அவர்கள்", "வந்தார்கள்", "they came - plural/respectful")],
        "verbs": [("சாப்பிடு", "சாப்பிட்டான்", "சாப்பிடுவான்", "சாப்பிடுவேன்"), ("செல்", "சென்றான்", "செல்வான்", "செல்வேன்"), ("படி", "படித்தான்", "படிப்பான்", "படிப்பேன்")],
        "festivals": [("பொங்கல்", "தமிழர் திருநாள் அறுவடை விழா"), ("தீபாவளி", "ஒளியின் திருவிழா"), ("கார்த்திகை தீபம்", "விளக்குகளின் திருவிழா")],
        "dance_forms": [("பரதநாட்டியம்", "தமிழ்நாட்டின் பாரம்பரிய நடனம்")],
        "poets": [("திருவள்ளுவர்", "திருக்குறளை இயற்றியவர்"), ("பாரதியார்", "மகாகவி, விடுதலைக் கவிஞர்"), ("கம்பர்", "கம்பராமாயணத்தை இயற்றியவர்")],
        "literary_works": [("சிலப்பதிகாரம்", "இளங்கோவடிகள்"), ("மணிமேகலை", "சீத்தலைச் சாத்தனார்"), ("திருக்குறள்", "திருவள்ளுவர்")],
        "rivers": [("காவிரி", "தலைக்காவிரியில் உற்பத்தியாகிறது"), ("வைகை", "மதுரையின் முக்கிய நதி"), ("தாமிரபரணி", "பொதிகை மலையில் உற்பத்தியாகிறது")],
        "kings": [("இராசராச சோழன்", "தஞ்சை பெரிய கோயிலை கட்டியவர்"), ("இராஜேந்திர சோழன்", "கங்கை கொண்ட சோழபுரத்தை கட்டியவர்")],
        "code_mixed": [
            ("இன்னைக்கு office-ல ரொம்ப work இருக்கு, லேட்டா தான் போவேன்.", "work", "வேலை"),
            ("நாளைக்கு exam இருக்கு, அதனால இன்னைக்கு night நல்லா படிக்கணும்.", "exam", "தேர்வு"),
            ("அந்த movie ரொம்ப அருமையா இருந்தது, நீ கண்டிப்பா பார்க்கணும்.", "movie", "திரைப்படம்"),
            ("ரயில்வே station-ல வெயிட் பண்ணிட்டு இருக்கேன், சீக்கிரம் வா.", "station", "நிலையம்")
        ]
    },
    "kannada": {
        "lang_name": "Kannada",
        "script": "ಕನ್ನಡ",
        "pronouns": [("ಅವನು", "ಬಂದನು", "he came - masculine singular"), ("ಅವಳು", "ಬಂದಳು", "she came - feminine singular"), ("ಅವರು", "ಬಂದರು", "they came - plural/respectful")],
        "verbs": [("ತಿನ್ನು", "ತಿಂದನು", "ತಿನ್ನುತ್ತಾನೆ", "ತಿನ್ನುತ್ತೇನೆ"), ("ಹೋಗು", "ಹೋದನು", "ಹೋಗುತ್ತಾನೆ", "ಹೋಗುತ್ತೇನೆ"), ("ಓದು", "ಓದಿದನು", "ಓದುತ್ತಾನೆ", "ಓದುತ್ತೇನೆ")],
        "festivals": [("ಯುಗಾದಿ", "ಹೊಸ ವರ್ಷದ ಹಬ್ಬ"), ("ದಸರಾ", "ಮೈಸೂರು ನಾಡಹಬ್ಬ"), ("ಸಂಕ್ರಾಂತಿ", "ಸುಗ್ಗಿ ಹಬ್ಬ")],
        "dance_forms": [("ಯಕ್ಷಗಾನ", "ಕರಾವಳಿಯ ಸಾಂಪ್ರದಾಯಿಕ ಕಲೆ")],
        "poets": [("ಪಂಪ", "ಆದಿಕವಿ, ವಿಕ್ರಮಾರ್ಜುನ ವಿಜಯ ಬರೆದವರು"), ("ಕುವೆಂಪು", "ರಾಷ್ಟ್ರಕವಿ, ಜ್ಞಾನಪೀಠ ಪ್ರಶಸ್ತಿ ವಿಜೇತರು"), ("ಕುಮಾರವ್ಯಾಸ", "ಕರ್ಣಾಟ ಭಾರತ ಕಥಾಮಂಜರಿ ಬರೆದವರು")],
        "literary_works": [("ಕವಿರಾಜಮಾರ್ಗ", "ಶ್ರೀವಿಜಯ/ಅಮೋಘವರ್ಷ"), ("ಹರಿಶ್ಚಂದ್ರ ಕಾವ್ಯ", "ರಾಘವಾಂಕ"), ("ಮುಕಜ್ಜಿಯ ಕನಸುಗಳು", "ಶಿವರಾಮ ಕಾರಂತ")],
        "rivers": [("ಕಾವೇರಿ", "ತಲಕಾವೇರಿಯಲ್ಲಿ ಹುಟ್ಟುತ್ತದೆ"), ("ಕೃಷ್ಣಾ", "ಮಹಾರಾಷ್ಟ್ರದ ಮಹಾಬಲೇಶ್ವರದಲ್ಲಿ ಹುಟ್ಟುತ್ತದೆ"), ("ಶರಾವತಿ", "ಜೋಗ ಜಲಪಾತ ಸೃಷ್ಟಿಸುವ ನದಿ")],
        "kings": [("ಕೃಷ್ಣದೇವರಾಯ", "ವಿಜಯನಗರದ ಪ್ರಸಿದ್ಧ ಅರಸ"), ("ಮಯೂರಶರ್ಮ", "ಕದಂಬ ರಾಜವಂಶದ ಸ್ಥಾಪಕ")],
        "code_mixed": [
            ("ಇವತ್ತು ತುಂಬಾ rain ಬರ್ತಿದೆ, ಅದಕ್ಕೆ ನಾನು office ಹೋಗ್ತಿಲ್ಲ.", "rain", "ಮಳೆ"),
            ("ನನ್ನ friend ನಾಳೆ ಬರ್ತಿದ್ದಾನೆ, ಅವನಿಗೆ railway station ನಲ್ಲಿ ಮೀಟ್ ಮಾಡ್ತೀನಿ.", "meet", "ಭೇಟಿ"),
            ("ಆ movie ತುಂಬಾ boring ಆಗಿದೆ, ನೀನು ನೋಡಬೇಡ.", "movie", "ಚಲನಚಿತ್ರ"),
            ("ನಾಳೆ exam ರಿಸಲ್ಟ್ ಬರ್ತಿದೆ, ಸ್ವಲ್ಪ tension ಆಗ್ತಿದೆ.", "result", "ಫಲಿತಾಂಶ")
        ]
    },
    "malayalam": {
        "lang_name": "Malayalam",
        "script": "മലയാളം",
        "pronouns": [("അവൻ", "വന്നു", "he came"), ("അവൾ", "വന്നു", "she came"), ("അവർ", "വന്നു", "they came")],
        "verbs": [("കഴിക്കുക", "കഴിച്ചു", "കഴിക്കും", "കഴിക്കുന്നു"), ("പോകുക", "പോയി", "പോകും", "പോകുന്നു"), ("വായിക്കുക", "വായിച്ചു", "വായിക്കും", "വായിക്കുന്നു")],
        "festivals": [("ഓണം", "കേരളത്തിന്റെ ദേശീയോത്സവം"), ("വിഷു", "കൊല്ലവർഷാരംഭ ഉത്സവം"), ("തിരുവാതിര", "ശിവപൂജാ ഉത്സവം")],
        "dance_forms": [("കഥകളി", "കേരളത്തിന്റെ തനത് നൃത്ത രൂപം"), ("മോഹിനിയാട്ടം", "കേരളത്തിന്റെ ലാസ്യ നൃത്തം")],
        "poets": [("തുഞ്ചത്ത് എഴുത്തച്ഛൻ", "മലയാള ഭാഷയുടെ പിതാവ്"), ("വള്ളത്തോൾ", "മഹാകവി, കേരള കലാമണ്ഡലം സ്ഥാപകൻ"), ("കുമാരനാശാൻ", "സ്നേഹഗായകൻ, കരുണ എഴുതിയവർ")],
        "literary_works": [("അദ്ധ്യാത്മരാമായണം കിളിപ്പാട്ട്", "തുഞ്ചത്ത് എഴുത്തച്ഛൻ"), ("നാലുകെട്ട്", "എം.ടി. വാസുദേവൻ നായർ"), ("ഇന്ദുലേഖ", "ഒയ്യാരത്ത് ചന്തുമേനോൻ")],
        "rivers": [("പെരിയാർ", "കേരളത്തിലെ ഏറ്റവും നീളം കൂടിയ നദി"), ("ഭാരതപ്പുഴ", "നിള എന്നറിയപ്പെടുന്ന നദി"), ("പമ്പ", "ശബരിമലയുമായി ബന്ധപ്പെട്ട നദി")],
        "kings": [("മാർത്താണ്ഡവർമ്മ", "ആധുനിക തിരുവിതാംകൂറിന്റെ ശില്പി"), ("സാമൂതിരി", "കോഴിക്കോട് ഭരിച്ചിരുന്ന ഭരണാധികാരി")],
        "code_mixed": [
            ("ഇന്ന് ഭയങ്കര traffic ആയിരുന്നു, അതുകൊണ്ട് ഞാൻ ലേറ്റായി.", "traffic", "ഗതാഗതം"),
            ("നാളെ എന്റെ class സുഹൃത്തിന്റെ birthday ആണ്, എനിക്ക് സമ്മാനം വാങ്ങണം.", "birthday", "ജന്മദിനം"),
            ("ആ movie കണ്ടിട്ട് എനിക്ക് ഭയങ്കര ഇഷ്ടമായി, നല്ലൊരു കഥയാണ്.", "movie", "സിനിമ"),
            ("എനിക്ക് പുതിയൊരു job ഓഫർ കിട്ടിയിട്ടുണ്ട്, അടുത്ത മാസം ജോയിൻ ചെയ്യണം.", "job", "ജോലി")
        ]
    }
}

# Programmatic question compilers for the 10 datasets per language
def generate_questions(lang_code, dataset_index):
    lang = languages_data[lang_code]
    questions = []
    
    # Dataset 1: Grammar - Verb Conjugations and Tenses
    if dataset_index == 1:
        # Generate 25 verb agreement questions
        for i in range(25):
            pron = lang["pronouns"][i % len(lang["pronouns"])]
            verb = lang["verbs"][(i // 3) % len(lang["verbs"])]
            
            # Formulate grammatical alignment question
            question_text = f"Identify the correct verb agreement for the pronoun '{pron[0]}' in {lang['lang_name']}: '{pron[0]} ______.' (Context: {pron[2]} and verb base '{verb[0]}')"
            options = [verb[1], verb[2], verb[3], verb[1] + "ు" if lang_code == "telugu" else verb[1] + "്"]
            
            # Clean up option lists to be unique and realistic
            options = list(set(options))
            while len(options) < 4:
                options.append(f"{verb[0]}_opt_{len(options)}")
            options.sort()
            
            correct_val = verb[1]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"In {lang['lang_name']} grammar, the pronoun '{pron[0]}' matches with the past tense verb form '{verb[1]}'.",
                "language": lang_code
            })
            
    # Dataset 2: Classical Literature & Authors
    elif dataset_index == 2:
        for i in range(25):
            poet = lang["poets"][i % len(lang["poets"])]
            work = lang["literary_works"][(i + 1) % len(lang["literary_works"])]
            
            question_text = f"Which famous {lang['lang_name']} literary work or historical milestone is associated with the scholar/writer '{poet[0]}'?"
            options = [work[0], lang["literary_works"][0][0], lang["literary_works"][1][0], lang["literary_works"][2][0]]
            options[i % 4] = work[0]
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Other literary work {len(options)}")
            options.sort()
            
            correct_val = work[0]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"The scholar '{poet[0]}' is renowned for contributions related to '{correct_val}'.",
                "language": lang_code
            })

    # Dataset 3: General Knowledge - Geography & Landmarks
    elif dataset_index == 3:
        for i in range(25):
            river = lang["rivers"][i % len(lang["rivers"])]
            king = lang["kings"][(i + 2) % len(lang["kings"])]
            
            question_text = f"Which of the following geographical features is associated with '{river[0]}' or historical kingdoms like '{king[0]}'?"
            options = [river[0], king[0], "Vindhya Range", "Deccan Plateau"]
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Landmark {len(options)}")
            options.sort()
            
            correct_val = river[0]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"'{river[0]}' is a major natural element associated with the geography of the {lang['lang_name']} speaking region.",
                "language": lang_code
            })

    # Dataset 4: Code-Mixed Language Comprehension
    elif dataset_index == 4:
        for i in range(25):
            mixed = lang["code_mixed"][i % len(lang["code_mixed"])]
            
            question_text = f"Identify the meaning of the English code-mixed word '{mixed[1]}' in the sentence: '{mixed[0]}'"
            options = [mixed[2], "ఉత్తేజం (Excitement)", "కార్యాలయం (Office)", "సమయం (Time)"]
            if lang_code == "tamil":
                options = [mixed[2], "வேலை (Work)", "திரைப்படம் (Movie)", "பள்ளி (School)"]
            elif lang_code == "kannada":
                options = [mixed[2], "ಕೆಲಸ (Work)", "ಶಾಲೆ (School)", "ಸಮಯ (Time)"]
            elif lang_code == "malayalam":
                options = [mixed[2], "ജോലി (Work)", "സിനിമ (Movie)", "സമയം (Time)"]
                
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Option {len(options)}")
            options.sort()
            
            correct_val = mixed[2]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"The code-mixed English word '{mixed[1]}' corresponds to the native term '{mixed[2]}'.",
                "language": lang_code
            })

    # Dataset 5: Logical Reasoning & Assertion-Reason
    elif dataset_index == 5:
        assertions = [
            ("Dravidian languages have agglutinative morphology.", "Suffixes are stacked onto root words sequentially.", "A"),
            ("Classical literature in South India is highly influential.", "It dates back to the Sangam era and medieval dynasties.", "A"),
            ("Code-mixed communication is growing rapidly in urban centers.", "It combines English syntax or vocabulary with native structures for comfort.", "A"),
            ("Low-resource LLMs struggle with Indian languages.", "Their tokenizers are optimized predominantly for English text.", "A")
        ]
        for i in range(25):
            assertion = assertions[i % len(assertions)]
            
            question_text = f"Assertion: {assertion[0]} \nReason: {assertion[1]}"
            options = [
                "A: Both Assertion and Reason are true, and Reason is the correct explanation.",
                "B: Both Assertion and Reason are true, but Reason is not the correct explanation.",
                "C: Assertion is true, but Reason is false.",
                "D: Assertion is false, but Reason is true."
            ]
            
            questions.append({
                "type": "assertion_reason",
                "questionText": question_text,
                "options": options,
                "correctAnswer": assertion[2],
                "explanation": f"Both statements are factual and the reasoning correctly explains the assertion.",
                "language": lang_code
            })

    # Dataset 6: Cultural Knowledge & Festivals
    elif dataset_index == 6:
        for i in range(25):
            fest = lang["festivals"][i % len(lang["festivals"])]
            dance = lang["dance_forms"][(i + 1) % len(lang["dance_forms"])]
            
            question_text = f"Which of the following cultural events or dance structures is described as: '{fest[1]}'?"
            options = [fest[0], dance[0], "Bharatanatyam", "Kathakali"]
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Festival Option {len(options)}")
            options.sort()
            
            correct_val = fest[0]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"'{fest[0]}' is celebrated as '{fest[1]}' in the culture.",
                "language": lang_code
            })

    # Dataset 7: Fill in the Blanks - Vocabulary
    elif dataset_index == 7:
        vocab = [
            ("సహాయం (Help)", "కష్టాల్లో ఉన్న వారికి ______ చేయాలి.", "సహాయం"),
            ("విజయం (Success)", "నిరంతర సాధన వల్లనే ______ లభిస్తుంది.", "విజయం"),
            ("జ్ఞానం (Knowledge)", "పుస్తకాలు చదవడం వల్ల ______ పెరుగుతుంది.", "జ్ఞానం"),
        ]
        if lang_code == "tamil":
            vocab = [
                ("உதவி (Help)", "கஷ்டத்தில் இருப்பவர்களுக்கு ______ செய்ய வேண்டும்.", "உதவி"),
                ("வெற்றி (Success)", "முயற்சி செய்தால் ______ கிடைக்கும்.", "வெற்றி"),
                ("அறிவு (Knowledge)", "நூல்களைப் படிப்பதால் ______ வளரும்.", "அறிவு"),
            ]
        elif lang_code == "kannada":
            vocab = [
                ("ಸಹಾಯ (Help)", "ಕಷ್ಟದಲ್ಲಿರುವವರಿಗೆ ______ ಮಾಡಬೇಕು.", "ಸಹಾಯ"),
                ("ಯಶಸ್ಸು (Success)", "ಪರಿಶ್ರಮದಿಂದ ______ ಸಿಗುತ್ತದೆ.", "ಯಶಸ್ಸು"),
                ("ಜ್ಞಾನ (Knowledge)", "ಪುಸ್ತಕಗಳನ್ನು ಓದುವುದರಿಂದ ______ ಬೆಳೆಯುತ್ತದೆ.", "ಜ್ಞಾನ"),
            ]
        elif lang_code == "malayalam":
            vocab = [
                ("സഹായം (Help)", "കഷ്ടതയിലുള്ളവർക്ക് ______ ചെയ്യണം.", "സഹായം"),
                ("വിജയം (Success)", "ശ്രമിച്ചാൽ ______ ലഭിക്കും.", "വിജയം"),
                ("അറിവ് (Knowledge)", "പുസ്തകങ്ങൾ വായിച്ചാൽ ______ വളരും.", "അറിവ്"),
            ]
            
        for i in range(25):
            item = vocab[i % len(vocab)]
            question_text = f"Fill in the blank with the correct word: '{item[1]}'"
            options = [item[2], "వేగం", "సుఖం", "కోపం"]
            if lang_code == "tamil":
                options = [item[2], "வேகம்", "கோபம்", "அன்பு"]
            elif lang_code == "kannada":
                options = [item[2], "ವೇಗ", "ಕೋಪ", "ಪ್ರೀತಿ"]
            elif lang_code == "malayalam":
                options = [item[2], "വേഗത", "കോപം", "സ്നേഹം"]
                
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Option {len(options)}")
            options.sort()
            
            correct_val = item[2]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "fill_blanks",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"Based on semantic context, the word '{item[2]}' completes the phrase correctly.",
                "language": lang_code
            })

    # Dataset 8: Grammar - Pronoun Status Agreements
    elif dataset_index == 8:
        for i in range(25):
            pron = lang["pronouns"][2]  # Plural/respectful
            verb = lang["verbs"][i % len(lang["verbs"])]
            
            question_text = f"Choose the respectful/plural suffix verb form for pronoun '{pron[0]}' (Context verb: '{verb[0]}'):"
            options = [verb[1], verb[2], verb[1] + "ారు", verb[3]]
            if lang_code == "tamil":
                options = [verb[1], verb[2], verb[1] + "ார்கள்", verb[3]]
            elif lang_code == "kannada":
                options = [verb[1], verb[2], verb[1] + "ರು", verb[3]]
            elif lang_code == "malayalam":
                options = [verb[1], verb[2], verb[1] + "ു", verb[3]]
                
            # Filter and deduplicate
            options = list(set(options))
            while len(options) < 4:
                options.append(f"VerbSuffix_{len(options)}")
            options.sort()
            
            # The respectful suffix verb matches pron[1] in pronouns dictionary which is verb plural
            correct_val = verb[1] if lang_code == "malayalam" else (verb[1] + "ారు" if lang_code == "telugu" else (verb[1] + "ார்கள்" if lang_code == "tamil" else verb[1] + "ರು"))
            if correct_val not in options:
                options[0] = correct_val
                options.sort()
                
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"Respectful or plural pronouns require matching verb agreement suffixes in Dravidian morphosyntax.",
                "language": lang_code
            })

    # Dataset 9: General Knowledge - Modern Terminology
    elif dataset_index == 9:
        terms = [
            ("కంప్యూటర్ (Computer)", "సమాచార సాంకేతిక పరిజ్ఞానంలో 'Computer' ను తెలుగులో ఏమంటారు?", "సంగణకం"),
            ("అంతర్జాలం (Internet)", "ప్రపంచ వ్యాప్తంగా అనుసంధానించబడిన నెట్‌వర్క్ 'Internet' ని తెలుగులో ఏమంటారు?", "అంతర్జాలం"),
        ]
        if lang_code == "tamil":
            terms = [
                ("கணினி (Computer)", "தகவல் தொழில்நுட்பத்தில் 'Computer' என்பதை தமிழில் எவ்வாறு அழைப்போம்?", "கணினி"),
                ("இணையம் (Internet)", "உலகளாவிய நெட்வொர்க்கான 'Internet' என்பதை தமிழில் எவ்வாறு அழைப்போம்?", "இணையம்"),
            ]
        elif lang_code == "kannada":
            terms = [
                ("ಗಣಕಯಂತ್ರ (Computer)", "ಮಾಹಿತಿ ತಂತ್ರಜ್ಞಾನದಲ್ಲಿ 'Computer' ಅನ್ನು ಕನ್ನಡದಲ್ಲಿ ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?", "ಗಣಕಯಂತ್ರ"),
                ("ಅಂತರ್ಜಾಲ (Internet)", "ವಿಶ್ವವ್ಯಾಪಿ ನೆಟ್‌ವರ್ಕ್ 'Internet' ಅನ್ನು ಕನ್ನಡದಲ್ಲಿ ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?", "ಅಂತರ್ಜಾಲ"),
            ]
        elif lang_code == "malayalam":
            terms = [
                ("കമ്പ്യൂട്ടർ (Computer)", "വിവരസാങ്കേതികവിദ്യയിൽ 'Computer' എന്നതിനെ മലയാളത്തിൽ എന്ത് വിളിക്കുന്നു?", "സംഗണകം"),
                ("ഇന്റർനെറ്റ് (Internet)", "ആഗോള ശൃംഖലയായ 'Internet' എന്നതിനെ മലയാളത്തിൽ എന്ത് വിളിക്കുന്നു?", "ഇന്റർനെറ്റ്"),
            ]
            
        for i in range(25):
            term = terms[i % len(terms)]
            question_text = f"Which is the correct technical translation/adaptation: '{term[1]}'"
            options = [term[2], "దూరదర్శిని", "సంచారవాణి", "ఆకాశవాണി"]
            if lang_code == "tamil":
                options = [term[2], "தொலைக்காட்சி", "கைப்பேசி", "வானொலி"]
            elif lang_code == "kannada":
                options = [term[2], "ದೂರದರ್ಶನ", "ಮೊಬೈಲ್", "ಆಕಾಶವಾಣಿ"]
            elif lang_code == "malayalam":
                options = [term[2], "ടെലിവിഷൻ", "മൊബൈൽ", "റേഡിയോ"]
                
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Technical_{len(options)}")
            options.sort()
            
            correct_val = term[2]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": f"The term '{term[2]}' is the accepted standard linguistic equivalent for this technology.",
                "language": lang_code
            })

    # Dataset 10: Logical Reasoning - Word Analogies
    else:
        analogies = [
            ("నది : నీరు :: అడవి : ______", "చెట్లు", "నదిలో నీరు ఉన్నట్లుగానే, అడవిలో చెట్లు ఉంటాయి."),
            ("సూర్యుడు : పగలు :: చంద్రుడు : ______", "రాత్రి", "సూర్యుడు పగలు వెలుగునిస్తే, చంద్రుడు రాత్రి వెలుగునిస్తాడు.")
        ]
        if lang_code == "tamil":
            analogies = [
                ("ஆறு : நீர் :: காடு : ______", "மரங்கள்", "ஆற்றில் நீர் இருப்பது போல, காட்டில் மரங்கள் இருக்கும்."),
                ("சூரியன் : பகல் :: சந்திரன் : ______", "இரவு", "சூரியன் பகலில் ஒளி தருவது போல, சந்திரன் இரவில் ஒளி தருவார்.")
            ]
        elif lang_code == "kannada":
            analogies = [
                ("ನದಿ : ನೀರು :: ಕಾಡು : ______", "ಮರಗಳು", "ನದಿಯಲ್ಲಿ ನೀರು ಇರುವಂತೆ, ಕಾಡಿನಲ್ಲಿ ಮರಗಳು ಇರುತ್ತವೆ."),
                ("ಸೂರ್ಯ : ಹಗಲು :: ಚಂದ್ರ : ______", "ರಾತ್ರಿ", "ಸೂರ್ಯ ಹಗಲಿನಲ್ಲಿ ಬೆಳಕು ನೀಡಿದರೆ, ಚಂದ್ರ ರಾತ್ರಿಯಲ್ಲಿ ಬೆಳಕು ನೀಡುತ್ತಾನೆ.")
            ]
        elif lang_code == "malayalam":
            analogies = [
                ("നദി : വെള്ളം :: കാട് : ______", "മരങ്ങൾ", "നദിയിൽ വെള്ളമുള്ളതുപോലെ കാട്ടിൽ മരങ്ങളുണ്ട്."),
                ("സൂര്യൻ : പകൽ :: ചന്ദ്രൻ : ______", "രാത്രി", "സൂര്യൻ പകൽ വെളിച്ചം നൽകുമ്പോൾ ചന്ദ്രൻ രാത്രിയിൽ വെളിച്ചം നൽകുന്നു.")
            ]
            
        for i in range(25):
            analogy = analogies[i % len(analogies)]
            question_text = f"Complete the analogy in {lang['lang_name']}: '{analogy[0]}'"
            options = [analogy[1], "నక్షత్రాలు" if lang_code == "telugu" else "நட்சத்திரங்கள்" if lang_code == "tamil" else "ನಕ್ಷತ್ರಗಳು" if lang_code == "kannada" else "നക്ഷത്രങ്ങൾ", "ఆకాశం" if lang_code == "telugu" else "வானம்" if lang_code == "tamil" else "ಆಕಾಶ" if lang_code == "kannada" else "ആകാശം", "భూమి" if lang_code == "telugu" else "பூமி" if lang_code == "tamil" else "ಭೂಮಿ" if lang_code == "kannada" else "ഭൂമി"]
            options = list(set(options))
            while len(options) < 4:
                options.append(f"Analogy_{len(options)}")
            options.sort()
            
            correct_val = analogy[1]
            correct_idx = chr(65 + options.index(correct_val))
            
            questions.append({
                "type": "mcq",
                "questionText": question_text,
                "options": options,
                "correctAnswer": correct_idx,
                "explanation": analogy[2],
                "language": lang_code
            })

    return questions

# Categories definitions
categories_map = {
    1: ("grammar", "easy", "Grammar Agreement & Syntax"),
    2: ("culture", "hard", "Classical Literature & Epics"),
    3: ("general_knowledge", "easy", "Geography & Regional Landmarks"),
    4: ("understanding", "medium", "Code-Mixed Conversational Understanding"),
    5: ("mcq_reasoning", "hard", "Assertion-Reason Logical Inference"),
    6: ("culture", "easy", "Traditional Festivals & Folk Performing Arts"),
    7: ("grammar", "medium", "Vocabulary Infill & Semantic Coherence"),
    8: ("grammar", "hard", "Respectful Verb Conjugations & Honorifics"),
    9: ("general_knowledge", "medium", "Modern Technical Terminology"),
    10: ("mcq_reasoning", "medium", "Linguistic Analogies & Contextual Reasoning")
}

# Compile and save 10 datasets for each language
for lang_code, info in languages_data.items():
    for d_idx in range(1, 11):
        cat_key, diff, name_suffix = categories_map[d_idx]
        dataset_name = f"{info['lang_name']} {name_suffix}"
        
        # Generate 25 questions
        questions = generate_questions(lang_code, d_idx)
        
        payload = {
            "name": dataset_name,
            "description": f"Standardized evaluation benchmark dataset assessing {dataset_name.lower()} in low-resource setups.",
            "language": lang_code,
            "category": cat_key,
            "difficulty": diff,
            "questions": questions
        }
        
        filename = f"datasets/{lang_code}/dataset_{d_idx:02d}.json"
        with open(filename, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)

print("Generated 40 Dravidian Language datasets successfully under /datasets/!")
