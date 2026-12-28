#include <QColor>
#include <QCommandLineParser>
#include <QCoreApplication>
#include <QGuiApplication>
#include <QImage>
#include <QMetaObject>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include <QQuickWindow>
#include <QTimer>

// Minimal stand-in for Tender's ShellController context (`App`) so the
// gallery and the generic components can run standalone.
class DemoApp : public QObject
{
    Q_OBJECT
    Q_PROPERTY(bool darkTheme MEMBER m_darkTheme NOTIFY themeChanged)
    Q_PROPERTY(QString accentColor MEMBER m_accentColor NOTIFY themeChanged)
    Q_PROPERTY(QString onAccentColor MEMBER m_onAccentColor NOTIFY themeChanged)
    Q_PROPERTY(bool reducedMotion MEMBER m_reducedMotion NOTIFY themeChanged)
    Q_PROPERTY(int webSearchTick READ webSearchTick CONSTANT)

public:
    explicit DemoApp(QObject *parent = nullptr) : QObject(parent) {}

    int webSearchTick() const { return 0; }

    Q_INVOKABLE void requestQuit() { QCoreApplication::quit(); }

signals:
    void themeChanged();

private:
    bool m_darkTheme = true;
    QString m_accentColor = QStringLiteral("#0050EF");
    QString m_onAccentColor = QStringLiteral("#FFFFFF");
    bool m_reducedMotion = false;
};

static QString inkForAccent(const QString &hex)
{
    QColor c(hex);
    if (!c.isValid())
        return QStringLiteral("#FFFFFF");
    const double lum = 0.2126 * c.redF() + 0.7152 * c.greenF() + 0.0722 * c.blueF();
    return lum > 0.62 ? QStringLiteral("#000000") : QStringLiteral("#FFFFFF");
}

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);
    QCoreApplication::setApplicationName(QStringLiteral("Tonight"));
    QCoreApplication::setApplicationVersion(QStringLiteral("0.1.0"));

    QCommandLineParser parser;
    parser.setApplicationDescription(QStringLiteral("Tonight — Tender QML component library gallery"));
    parser.addHelpOption();
    parser.addVersionOption();
    QCommandLineOption themeOpt(QStringLiteral("theme"),
                                QStringLiteral("Theme: dark (default) or light"),
                                QStringLiteral("mode"), QStringLiteral("dark"));
    QCommandLineOption accentOpt(QStringLiteral("accent"),
                                 QStringLiteral("Accent color in hex (default #0050EF)"),
                                 QStringLiteral("hex"), QStringLiteral("#0050EF"));
    QCommandLineOption reducedOpt(QStringLiteral("reduced-motion"),
                                  QStringLiteral("Disable animations"));
    QCommandLineOption grabOpt(QStringLiteral("grab"),
                               QStringLiteral("Render the gallery to a PNG file and exit"),
                               QStringLiteral("png"));
    QCommandLineOption grabDelayOpt(QStringLiteral("grab-delay"),
                                    QStringLiteral("Delay before --grab in ms"),
                                    QStringLiteral("ms"), QStringLiteral("1400"));
    parser.addOptions({themeOpt, accentOpt, reducedOpt, grabOpt, grabDelayOpt});
    parser.process(app);

    DemoApp demo;
    demo.setProperty("darkTheme", parser.value(themeOpt) != QStringLiteral("light"));
    const QString accent = parser.value(accentOpt);
    demo.setProperty("accentColor", accent);
    demo.setProperty("onAccentColor", inkForAccent(accent));
    demo.setProperty("reducedMotion", parser.isSet(reducedOpt));

    QQmlApplicationEngine engine;
    engine.rootContext()->setContextProperty(QStringLiteral("App"), &demo);
    engine.loadFromModule(QStringLiteral("Tender"), QStringLiteral("Gallery"));
    if (engine.rootObjects().isEmpty())
        return 1;
    engine.loadFromModule(QStringLiteral("Tender"), QStringLiteral("ThemeBridge"));

    auto syncExpressive = [&engine, &demo]() {
        if (QObject *expressive = engine.singletonInstance<QObject *>(
                QStringLiteral("Tender"), QStringLiteral("Expressive"))) {
            expressive->setProperty("dark", demo.property("darkTheme").toBool());
        }
    };
    syncExpressive();
    QObject::connect(&demo, &DemoApp::themeChanged, &app, syncExpressive);

    for (QObject *obj : engine.rootObjects()) {
        if (auto *win = qobject_cast<QQuickWindow *>(obj)) {
            if (win->objectName() == QStringLiteral("galleryWindow"))
                win->setTitle(QStringLiteral("Tonight · 组件库"));
        }
    }

    if (parser.isSet(grabOpt)) {
        const QString out = parser.value(grabOpt);
        const int delay = qBound(200, parser.value(grabDelayOpt).toInt(), 15000);
        QTimer::singleShot(delay, &app, [&engine, out]() {
            QImage image;
            for (QObject *obj : engine.rootObjects()) {
                if (auto *win = qobject_cast<QQuickWindow *>(obj)) {
                    if (win->objectName() == QStringLiteral("galleryWindow")) {
                        image = win->grabWindow();
                        break;
                    }
                }
            }
            if (image.isNull() || !image.save(out)) {
                qWarning("Tonight: failed to grab gallery to %s", qUtf8Printable(out));
                QCoreApplication::exit(1);
                return;
            }
            QCoreApplication::quit();
        });
    }

    return app.exec();
}

#include "main.moc"
