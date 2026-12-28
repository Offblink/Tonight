cmake_minimum_required(VERSION 3.21)
project(Tonight VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_AUTOMOC ON)

find_package(Qt6 6.5 REQUIRED COMPONENTS Core Gui Qml Quick)
qt_standard_project_setup(REQUIRES 6.5)

file(GLOB QML_COMPONENTS RELATIVE "${CMAKE_CURRENT_SOURCE_DIR}" CONFIGURE_DEPENDS
    "qml/components/*.qml")

set(QML_FILES
    qml/Expressive.qml
    qml/TenderTheme.qml
    qml/ThemeBridge.qml
    qml/Gallery.qml
    ${QML_COMPONENTS}
)

set_source_files_properties(qml/Expressive.qml PROPERTIES QT_QML_SINGLETON_TYPE TRUE)
set_source_files_properties(qml/TenderTheme.qml PROPERTIES QT_QML_SINGLETON_TYPE TRUE)
set_source_files_properties(qml/components/KeyedListSync.qml PROPERTIES QT_QML_SINGLETON_TYPE TRUE)

qt_add_executable(Tonight WIN32 src/main.cpp)
target_link_libraries(Tonight PRIVATE Qt6::Core Qt6::Gui Qt6::Qml Qt6::Quick)
qt_add_qml_module(Tonight
    URI Tender
    VERSION 1.0
    QML_FILES ${QML_FILES}
)
