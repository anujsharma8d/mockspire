/**
 * Fallback content for non-English interviews, used when Gemini is unavailable.
 * English uses fallbackQuestionBank.js. The questions fit any role and difficulty,
 * and topics stay in English because they are only used internally.
 */

const LOCALIZED_FALLBACKS = {
    "es-ES": {
        questions: {
            Technical: [
                { question: "Explica la arquitectura y las tecnologías principales del proyecto más importante en el que has trabajado.", topic: "Architecture" },
                { question: "¿Cómo identificas y resuelves los cuellos de botella de rendimiento en una aplicación en producción?", topic: "Performance" },
                { question: "¿Qué aspectos de seguridad tienes en cuenta al diseñar e implementar una API?", topic: "API Security" },
                { question: "¿Cómo planteas las pruebas automatizadas y los casos límite en un proceso de negocio crítico?", topic: "Testing" }
            ],
            "System Design": [
                { question: "¿Cómo diseñarías un acortador de URL que deba soportar millones de peticiones al día?", topic: "Scalability" },
                { question: "Diseña un sistema de notificaciones que envíe correos, SMS y notificaciones push de forma fiable.", topic: "Messaging" },
                { question: "¿Cómo añadirías una capa de caché a un servicio con muchas lecturas y cómo mantendrías los datos coherentes?", topic: "Caching" },
                { question: "¿Qué harías para que un servicio siga disponible cuando falla una de sus dependencias?", topic: "Fault Tolerance" }
            ],
            Behavioral: [
                { question: "Háblame de un problema técnico difícil que hayas resuelto hace poco y de cómo lo abordaste.", topic: "Problem Solving" },
                { question: "Describe una ocasión en la que tuviste que aprender una tecnología nueva con rapidez para terminar una tarea.", topic: "Adaptability" },
                { question: "Cuéntame una situación en la que no estabas de acuerdo con un compañero. ¿Cómo la gestionaste?", topic: "Conflict Resolution" },
                { question: "Háblame de un error que cometiste en el trabajo. ¿Cómo lo solucionaste y qué aprendiste?", topic: "Accountability" }
            ],
            HR: [
                { question: "¿Qué te motiva en tu trabajo y en qué tipo de entorno rindes mejor?", topic: "Motivation" },
                { question: "¿Dónde te ves profesionalmente dentro de dos o tres años?", topic: "Career Goals" },
                { question: "¿Por qué te interesa este puesto?", topic: "Role Alignment" },
                { question: "¿Cómo te organizas cuando varias tareas urgentes llegan al mismo tiempo?", topic: "Time Management" }
            ]
        },
        feedback: {
            answer: ({ depth, clarity }) => `Tu respuesta mostró conocimientos relevantes, con una profundidad de ${depth}/10 y una claridad de ${clarity}/10.`,
            gaps: (gaps) => `Aspectos que conviene repasar: ${gaps}.`,
            idealAnswer: "Una respuesta completa explica con claridad los conceptos clave, da ejemplos prácticos y aborda las principales ventajas, desventajas y casos límite.",
            overall: (score) => `Buen trabajo durante la entrevista. Mostraste una buena base de conocimientos, con una puntuación global del ${score} %. Revisa los comentarios de cada pregunta para saber qué puedes mejorar.`
        }
    },
    "fr-FR": {
        questions: {
            Technical: [
                { question: "Pouvez-vous expliquer l'architecture et les principales technologies de votre projet le plus marquant ?", topic: "Architecture" },
                { question: "Comment identifiez-vous et corrigez-vous les problèmes de performance d'une application en production ?", topic: "Performance" },
                { question: "Quels aspects de sécurité prenez-vous en compte lorsque vous concevez et développez une API ?", topic: "API Security" },
                { question: "Comment abordez-vous les tests automatisés et les cas limites dans un processus métier critique ?", topic: "Testing" }
            ],
            "System Design": [
                { question: "Comment concevriez-vous un service de raccourcissement d'URL capable de traiter des millions de requêtes par jour ?", topic: "Scalability" },
                { question: "Concevez un système de notifications qui envoie des e-mails, des SMS et des notifications push de manière fiable.", topic: "Messaging" },
                { question: "Comment ajouteriez-vous un cache à un service très sollicité en lecture, et comment garderiez-vous les données cohérentes ?", topic: "Caching" },
                { question: "Que feriez-vous pour qu'un service reste disponible lorsqu'une de ses dépendances tombe en panne ?", topic: "Fault Tolerance" }
            ],
            Behavioral: [
                { question: "Parlez-moi d'un problème technique difficile que vous avez résolu récemment et de votre démarche.", topic: "Problem Solving" },
                { question: "Décrivez une situation où vous avez dû apprendre rapidement une nouvelle technologie pour terminer une tâche.", topic: "Adaptability" },
                { question: "Racontez-moi une situation où vous étiez en désaccord avec un collègue. Comment l'avez-vous gérée ?", topic: "Conflict Resolution" },
                { question: "Parlez-moi d'une erreur que vous avez commise au travail. Comment l'avez-vous corrigée et qu'en avez-vous appris ?", topic: "Accountability" }
            ],
            HR: [
                { question: "Qu'est-ce qui vous motive dans votre travail, et dans quel environnement êtes-vous le plus efficace ?", topic: "Motivation" },
                { question: "Où vous voyez-vous professionnellement dans deux ou trois ans ?", topic: "Career Goals" },
                { question: "Pourquoi ce poste vous intéresse-t-il ?", topic: "Role Alignment" },
                { question: "Comment vous organisez-vous lorsque plusieurs tâches urgentes arrivent en même temps ?", topic: "Time Management" }
            ]
        },
        feedback: {
            answer: ({ depth, clarity }) => `Votre réponse a montré des connaissances pertinentes, avec une profondeur de ${depth}/10 et une clarté de ${clarity}/10.`,
            gaps: (gaps) => `Points à revoir : ${gaps}.`,
            idealAnswer: "Une réponse complète expose clairement les concepts clés, donne des exemples concrets et aborde les principaux compromis et cas limites.",
            overall: (score) => `Bon travail tout au long de l'entretien. Vous avez montré de bonnes bases, avec un score global de ${score} %. Consultez les commentaires de chaque question pour cibler vos axes d'amélioration.`
        }
    },
    "de-DE": {
        questions: {
            Technical: [
                { question: "Können Sie die Architektur und die wichtigsten Technologien Ihres bedeutendsten Projekts erläutern?", topic: "Architecture" },
                { question: "Wie erkennen und beheben Sie Leistungsengpässe in einer produktiven Anwendung?", topic: "Performance" },
                { question: "Welche Sicherheitsaspekte berücksichtigen Sie beim Entwurf und bei der Umsetzung einer API?", topic: "API Security" },
                { question: "Wie gehen Sie bei kritischen Geschäftsprozessen mit automatisierten Tests und Grenzfällen um?", topic: "Testing" }
            ],
            "System Design": [
                { question: "Wie würden Sie einen URL-Kürzungsdienst entwerfen, der Millionen von Anfragen pro Tag verarbeitet?", topic: "Scalability" },
                { question: "Entwerfen Sie ein Benachrichtigungssystem, das E-Mails, SMS und Push-Nachrichten zuverlässig versendet.", topic: "Messaging" },
                { question: "Wie würden Sie einen leselastigen Dienst um einen Cache erweitern, und wie halten Sie die Daten konsistent?", topic: "Caching" },
                { question: "Was würden Sie tun, damit ein Dienst verfügbar bleibt, wenn eine seiner Abhängigkeiten ausfällt?", topic: "Fault Tolerance" }
            ],
            Behavioral: [
                { question: "Erzählen Sie mir von einem schwierigen technischen Problem, das Sie kürzlich gelöst haben, und von Ihrer Vorgehensweise.", topic: "Problem Solving" },
                { question: "Beschreiben Sie eine Situation, in der Sie sich schnell in eine neue Technologie einarbeiten mussten, um eine Aufgabe abzuschließen.", topic: "Adaptability" },
                { question: "Erzählen Sie mir von einer Meinungsverschiedenheit im Team. Wie sind Sie damit umgegangen?", topic: "Conflict Resolution" },
                { question: "Erzählen Sie mir von einem Fehler, der Ihnen bei der Arbeit passiert ist. Wie haben Sie ihn behoben und was haben Sie daraus gelernt?", topic: "Accountability" }
            ],
            HR: [
                { question: "Was motiviert Sie bei Ihrer Arbeit, und in welchem Umfeld leisten Sie am meisten?", topic: "Motivation" },
                { question: "Wo sehen Sie sich beruflich in zwei bis drei Jahren?", topic: "Career Goals" },
                { question: "Warum interessieren Sie sich für diese Stelle?", topic: "Role Alignment" },
                { question: "Wie setzen Sie Prioritäten, wenn mehrere dringende Aufgaben gleichzeitig anfallen?", topic: "Time Management" }
            ]
        },
        feedback: {
            answer: ({ depth, clarity }) => `Ihre Antwort zeigte relevantes Wissen, mit einer Bewertung von ${depth}/10 für Tiefe und ${clarity}/10 für Klarheit.`,
            gaps: (gaps) => `Diese Themen sollten Sie wiederholen: ${gaps}.`,
            idealAnswer: "Eine vollständige Antwort erklärt die wichtigsten Konzepte klar, nennt praktische Beispiele und geht auf wesentliche Abwägungen und Grenzfälle ein.",
            overall: (score) => `Gute Leistung im gesamten Interview. Sie haben solide Grundkenntnisse gezeigt und insgesamt ${score} % erreicht. Sehen Sie sich das Feedback zu den einzelnen Fragen an, um sich gezielt zu verbessern.`
        }
    },
    "pt-BR": {
        questions: {
            Technical: [
                { question: "Você pode explicar a arquitetura e as principais tecnologias do projeto mais importante em que já trabalhou?", topic: "Architecture" },
                { question: "Como você identifica e resolve gargalos de desempenho em uma aplicação em produção?", topic: "Performance" },
                { question: "Quais cuidados de segurança você toma ao projetar e implementar uma API?", topic: "API Security" },
                { question: "Como você lida com testes automatizados e casos extremos em um processo de negócio crítico?", topic: "Testing" }
            ],
            "System Design": [
                { question: "Como você projetaria um encurtador de URLs capaz de atender milhões de requisições por dia?", topic: "Scalability" },
                { question: "Projete um sistema de notificações que envie e-mails, SMS e notificações push de forma confiável.", topic: "Messaging" },
                { question: "Como você adicionaria um cache a um serviço com muitas leituras e como manteria os dados consistentes?", topic: "Caching" },
                { question: "O que você faria para que um serviço continuasse disponível quando uma de suas dependências falhasse?", topic: "Fault Tolerance" }
            ],
            Behavioral: [
                { question: "Conte sobre um problema técnico difícil que você resolveu recentemente e como você o abordou.", topic: "Problem Solving" },
                { question: "Descreva uma situação em que você precisou aprender uma nova tecnologia rapidamente para concluir uma tarefa.", topic: "Adaptability" },
                { question: "Conte sobre uma situação em que você discordou de um colega. Como você lidou com isso?", topic: "Conflict Resolution" },
                { question: "Conte sobre um erro que você cometeu no trabalho. Como você o corrigiu e o que aprendeu?", topic: "Accountability" }
            ],
            HR: [
                { question: "O que motiva você no trabalho e em que tipo de ambiente você rende mais?", topic: "Motivation" },
                { question: "Onde você se vê profissionalmente daqui a dois ou três anos?", topic: "Career Goals" },
                { question: "Por que você se interessa por esta vaga?", topic: "Role Alignment" },
                { question: "Como você se organiza quando várias tarefas urgentes chegam ao mesmo tempo?", topic: "Time Management" }
            ]
        },
        feedback: {
            answer: ({ depth, clarity }) => `Sua resposta demonstrou conhecimento relevante, com profundidade de ${depth}/10 e clareza de ${clarity}/10.`,
            gaps: (gaps) => `Pontos a revisar: ${gaps}.`,
            idealAnswer: "Uma resposta completa explica com clareza os conceitos principais, traz exemplos práticos e aborda as principais vantagens, desvantagens e casos extremos.",
            overall: (score) => `Bom trabalho ao longo da entrevista. Você demonstrou uma boa base de conhecimento, com pontuação geral de ${score}%. Revise o feedback de cada pergunta para saber o que melhorar.`
        }
    }
};

const ENGLISH_FEEDBACK = {
    answer: ({ depth, clarity }) => `Your response demonstrated relevant knowledge with a depth rating of ${depth}/10 and clarity of ${clarity}/10.`,
    gaps: (gaps) => `Areas to review: ${gaps}.`,
    idealAnswer: "A complete, high-scoring answer clearly articulates the core concepts, gives practical examples, and addresses key trade-offs and edge cases.",
    overall: (score) => `Good effort across the interview session. You demonstrated good foundational knowledge with an overall score of ${score}%. Review the individual question feedback to target specific improvement areas.`
};

/** Returns null when the language has no localized questions, which is the case for English. */
const getLocalizedQuestions = (language, interviewType) => {
    const questions = LOCALIZED_FALLBACKS[language]?.questions;
    return questions ? questions[interviewType] || questions.Technical : null;
};

const getFallbackFeedback = (language) => LOCALIZED_FALLBACKS[language]?.feedback || ENGLISH_FEEDBACK;

module.exports = {
    getLocalizedQuestions,
    getFallbackFeedback
};
