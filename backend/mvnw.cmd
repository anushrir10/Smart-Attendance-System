@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.
@REM Maven Wrapper startup batch script, version 3.2.0
@REM ----------------------------------------------------------------------------

@IF "%__MVNW_ARG0_NAME__%"=="" (SET "__MVNW_ARG0_NAME__=%~nx0")
@SET ___MVNW_LOCATION=%~dp0
@IF "%MVNW_USERNAME%"=="" (
  @SET "MVNW_USERNAME=%USERNAME%"
)
@SET _MVNW_SETTINGS_XML_LOCATION=%USERPROFILE%\.m2\settings.xml
@SET _MVNW_MAVEN_TRUSTSTORE_LOCATION=%USERPROFILE%\.m2\truststore

@SETLOCAL
@SET MAVEN_PROJECTBASEDIR=%___MVNW_LOCATION%
@SET "MAVEN_WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"
@SET "MAVEN_WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties"
@SET DOWNLOAD_URL=
@FOR /F "usebackq tokens=1,2 delims==" %%A IN ("%MAVEN_WRAPPER_PROPERTIES%") DO (
    @IF "%%A"=="wrapperUrl" SET DOWNLOAD_URL=%%B
    @IF "%%A"=="distributionUrl" SET DISTRIBUTION_URL=%%B
)

@SET JAVA_HOME_DRIVE=%JAVA_HOME:~0,2%

@IF NOT "%JAVA_HOME%"=="" (
  @IF EXIST "%JAVA_HOME%\bin\java.exe" SET MVNW_LAUNCHER_JAR=%JAVA_HOME%\bin\java.exe
)

@IF "%MVNW_LAUNCHER_JAR%"=="" (
  @SET MVNW_LAUNCHER_JAR=java
)

@REM Detect JAVA_HOME from PATH
@FOR /F "tokens=*" %%i IN ('where java 2^>nul') do (
  @IF "%MVNW_LAUNCHER_JAR%"=="java" (
    @SET MVNW_LAUNCHER_JAR=%%i
  )
)

@IF NOT EXIST "%MAVEN_WRAPPER_JAR%" (
  @SET MVNW_VERBOSE=true
  @CALL "%MVNW_LAUNCHER_JAR%" -cp . org.apache.maven.wrapper.MavenWrapperMain %DOWNLOAD_URL% 2>NUL
  @powershell -Command "Invoke-WebRequest '%DOWNLOAD_URL%' -OutFile '%MAVEN_WRAPPER_JAR%'" 2>NUL
)

@"%MVNW_LAUNCHER_JAR%" ^
  %MAVEN_OPTS% ^
  %MAVEN_DEBUG_OPTS% ^
  -classpath "%MAVEN_WRAPPER_JAR%" ^
  "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" ^
  org.apache.maven.wrapper.MavenWrapperMain ^
  %MAVEN_ARGS% ^
  %*
@IF ERRORLEVEL 1 GOTO error
@GOTO end
:error
SET ERROR_CODE=%ERRORLEVEL%
:end
@ENDLOCAL & SET ERROR_CODE=%ERROR_CODE%
@CMD /C EXIT /B %ERROR_CODE%
